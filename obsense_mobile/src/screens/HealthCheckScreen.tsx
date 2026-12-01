import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StatusBar,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, CommonActions } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Logo from '../components/Logo';
import CustomButton from '../components/CustomButton';
import CustomAlert, { AlertType, AlertButton } from '../components/CustomAlert';
import { BottomTabParamList, RootStackParamList } from '../types/navigation';
import { Colors, Spacing } from '../theme';
import styles from '../styles/HealthCheckScreen.styles';
import { authenticatedRequest } from '../utils/api';
import {
  getToken,
  getUserProfile,
  logout,
  updateCompleteUserProfile,
} from '../utils/authStorage';

type Props = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'HealthCheck'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FrequencyValue = 'no' | 'Sometimes' | 'Frequently' | 'Always';
type TransportValue =
  | 'Walking'
  | 'Bike'
  | 'Public_Transportation'
  | 'Motorbike'
  | 'Automobile';

const GENDER_OPTIONS = ['Laki-laki', 'Perempuan'];

const FCVC_OPTIONS: { label: string; value: number }[] = [
  { label: 'Jarang', value: 1 },
  { label: 'Kadang', value: 2 },
  { label: 'Setiap Makan', value: 3 },
];

const NCP_OPTIONS: { label: string; value: number }[] = [
  { label: '1x', value: 1 },
  { label: '2x', value: 2 },
  { label: '3x', value: 3 },
  { label: '4x+', value: 4 },
];

const FREQ_OPTIONS: { label: string; value: FrequencyValue }[] = [
  { label: 'Tidak', value: 'no' },
  { label: 'Kadang', value: 'Sometimes' },
  { label: 'Sering', value: 'Frequently' },
  { label: 'Selalu', value: 'Always' },
];

const FAF_OPTIONS: { label: string; value: number }[] = [
  { label: '0x/mg', value: 0 },
  { label: '1–2x/mg', value: 1 },
  { label: '3–4x/mg', value: 2 },
  { label: '5+x/mg', value: 3 },
];

const TUE_OPTIONS: { label: string; value: number }[] = [
  { label: '≤ 2 jam', value: 0 },
  { label: '3–5 jam', value: 1 },
  { label: '> 5 jam', value: 2 },
];

const MTRANS_OPTIONS: { label: string; value: TransportValue }[] = [
  { label: 'Jalan Kaki', value: 'Walking' },
  { label: 'Sepeda', value: 'Bike' },
  { label: 'Umum', value: 'Public_Transportation' },
  { label: 'Motor', value: 'Motorbike' },
  { label: 'Mobil', value: 'Automobile' },
];

const parseDecimal = (raw: string): number =>
  Number(raw.trim().replace(',', '.'));

export default function HealthCheckScreen({ navigation }: Props) {
  const [step, setStep] = useState(1);
  const [calculating, setCalculating] = useState(false);

  // Alert state (seragam menggunakan CustomAlert)
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('info');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertButtons, setAlertButtons] = useState<AlertButton[]>([{ text: 'OK' }]);

  const showAlert = (
    type: AlertType,
    title: string,
    message: string,
    buttons?: AlertButton[],
  ) => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons(
      buttons ?? [{ text: 'OK', onPress: () => setAlertVisible(false) }],
    );
    setAlertVisible(true);
  };

  // Form 1: Genetik & Fisik
  const [nama, setNama] = useState('');
  const [usia, setUsia] = useState('');
  const [gender, setGender] = useState('Laki-laki');
  const [tinggiBadan, setTinggiBadan] = useState('');
  const [beratBadan, setBeratBadan] = useState('');
  const [riwayatKeluarga, setRiwayatKeluarga] = useState('Tidak');
  const [merokok, setMerokok] = useState('Tidak');

  // Form 2: Pola Konsumsi & Hidrasi (FFQ)
  const [fcvc, setFcvc] = useState<number>(2);
  const [favc, setFavc] = useState<boolean>(false);
  const [ncp, setNcp] = useState<number>(3);
  const [ch2o, setCh2o] = useState('2.0');
  const [caec, setCaec] = useState<FrequencyValue>('Sometimes');
  const [scc, setScc] = useState<boolean>(false);

  // Form 3: Aktivitas & Gaya Hidup
  const [faf, setFaf] = useState<number>(1);
  const [tue, setTue] = useState<number>(1);
  const [calc, setCalc] = useState<FrequencyValue>('no');
  const [mtrans, setMtrans] = useState<TransportValue>('Public_Transportation');
  const [catatan, setCatatan] = useState('');

  // Pre-fill data fisik dari profil user-service jika sudah pernah diisi
  useEffect(() => {
    getUserProfile().then(profile => {
      if (!profile) return;
      if (profile.name) setNama(profile.name);
      if (profile.age) setUsia(String(profile.age));
      if (profile.gender) {
        setGender(
          profile.gender === 'Female' || profile.gender === 'Perempuan'
            ? 'Perempuan'
            : 'Laki-laki',
        );
      }
      if (profile.height) setTinggiBadan(String(profile.height));
      if (profile.weight) setBeratBadan(String(profile.weight));
      if (profile.family_history_with_overweight !== undefined) {
        setRiwayatKeluarga(profile.family_history_with_overweight ? 'Ya' : 'Tidak');
      }
      if (profile.smoke !== undefined) {
        setMerokok(profile.smoke ? 'Ya' : 'Tidak');
      }
    });
  }, []);

  const validateStep1 = (): boolean => {
    if (!nama.trim()) {
      showAlert('warning', 'Data Belum Lengkap', 'Nama lengkap wajib diisi.');
      return false;
    }

    const ageNum = parseDecimal(usia);
    if (!usia.trim() || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      showAlert('warning', 'Usia Tidak Valid', 'Masukkan usia antara 1 hingga 120 tahun.');
      return false;
    }

    const heightNum = parseDecimal(tinggiBadan);
    if (!tinggiBadan.trim() || Number.isNaN(heightNum) || heightNum < 50 || heightNum > 250) {
      showAlert('warning', 'Tinggi Badan Tidak Valid', 'Masukkan tinggi badan antara 50 hingga 250 cm.');
      return false;
    }

    const weightNum = parseDecimal(beratBadan);
    if (!beratBadan.trim() || Number.isNaN(weightNum) || weightNum < 10 || weightNum > 400) {
      showAlert('warning', 'Berat Badan Tidak Valid', 'Masukkan berat badan antara 10 hingga 400 kg.');
      return false;
    }

    return true;
  };

  const validateStep2 = (): boolean => {
    const waterNum = parseDecimal(ch2o);
    if (!ch2o.trim() || Number.isNaN(waterNum) || waterNum < 0 || waterNum > 9.9) {
      showAlert('warning', 'Konsumsi Air Tidak Valid', 'Masukkan konsumsi air putih antara 0 hingga 9.9 liter/hari.');
      return false;
    }
    return true;
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!validateStep2()) return;
      setStep(3);
      return;
    }

    // Step 3: Validasi ulang & kirim ke backend
    if (!validateStep1() || !validateStep2()) return;

    setCalculating(true);
    try {
      const token = await getToken();
      if (!token) {
        await logout();
        showAlert('error', 'Sesi Berakhir', 'Token tidak ditemukan. Silakan login kembali.', [
          {
            text: 'OK',
            onPress: () => {
              setAlertVisible(false);
              (navigation.getParent() ?? navigation).dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                }),
              );
            },
          },
        ]);
        return;
      }

      // 1. Simpan/perbarui profil antropometri di user-service (PUT /users/me)
      const profileRes = await updateCompleteUserProfile({
        name: nama.trim(),
        age: Math.round(parseDecimal(usia)),
        gender,
        height: parseDecimal(tinggiBadan),
        weight: parseDecimal(beratBadan),
        family_history_with_overweight: riwayatKeluarga === 'Ya',
        smoke: merokok === 'Ya',
      });

      if (!profileRes.success) {
        showAlert('error', 'Gagal Menyimpan Profil', profileRes.error || 'Gagal menyimpan data profil fisik');
        return;
      }

      // 2. Pastikan ada siklus pemantauan 14 hari yang aktif (GET /cycles/current -> POST /cycles)
      const currentCycleRes = await authenticatedRequest<{ success?: boolean; data?: { id: number } | null }>(
        '/cycles/current',
        token,
        { method: 'GET' },
      );

      let activeCycleId = currentCycleRes.data?.data?.id;
      if (!activeCycleId) {
        const createCycleRes = await authenticatedRequest<{ success?: boolean; data?: { id: number } }>(
          '/cycles',
          token,
          { method: 'POST', body: JSON.stringify({}) },
        );
        if (!createCycleRes.success && createCycleRes.statusCode !== 409) {
          showAlert('error', 'Gagal Memulai Siklus', createCycleRes.error || 'Gagal memulai siklus pemantauan');
          return;
        }
        activeCycleId = createCycleRes.data?.data?.id;
      }

      // 3. Simpan log harian FFQ & gaya hidup lengkap ke assessment-service (POST /cycles/daily-logs)
      const dailyLogPayload = {
        ...(activeCycleId ? { cycle_id: activeCycleId } : {}),
        faf,
        tue,
        fcvc,
        ncp,
        favc,
        ch2o: Number(parseDecimal(ch2o).toFixed(1)),
        caec,
        scc,
        calc,
        mtrans,
        notes: catatan.trim() || null,
      };

      const logResult = await authenticatedRequest(
        '/cycles/daily-logs',
        token,
        {
          method: 'POST',
          body: JSON.stringify(dailyLogPayload),
        },
      );

      if (!logResult.success) {
        showAlert('error', 'Gagal Menyimpan Log', logResult.error || 'Gagal menyimpan log harian');
        return;
      }

      // 4. Arahkan ke AssessmentResultScreen untuk otomatis memicu prediksi ML
      navigation.navigate('AssessmentResult', { triggerPrediction: true });
    } catch (error) {
      console.error('Error saving health check:', error);
      showAlert('error', 'Kesalahan Sistem', 'Terjadi kesalahan saat menyimpan data');
    } finally {
      setCalculating(false);
    }
  };

  const handleBack = () => {
    if (step === 1) {
      navigation.navigate('Home');
    } else {
      setStep(step - 1);
    }
  };

  const isStep1Filled = Boolean(nama.trim() && usia.trim() && tinggiBadan.trim() && beratBadan.trim());
  const isStep2Filled = Boolean(ch2o.trim());

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Icon name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Logo size="small" showText={true} />
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Icon name="notifications-none" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>Asesmen Risiko Kesehatan</Text>
            <Text style={styles.title}>
              {step === 1 ? 'Data Genetik & Fisik' : step === 2 ? 'Pola Konsumsi (FFQ)' : 'Aktivitas & Gaya Hidup'}
            </Text>
            <Text style={styles.subtitle}>Langkah {step} dari 3</Text>
          </View>

          {/* Progress Indicator */}
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
          </View>

          {step === 1 && (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Form 1: Genetik & Fisik</Text>

              <Text style={styles.label}>Nama Lengkap *</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama"
                placeholderTextColor={Colors.textMuted}
                value={nama}
                onChangeText={setNama}
              />

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Text style={styles.label}>Usia (1–120 thn) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="25"
                    placeholderTextColor={Colors.textMuted}
                    value={usia}
                    onChangeText={setUsia}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfField}>
                  <Text style={styles.label}>Jenis Kelamin *</Text>
                  <View style={styles.genderRow}>
                    {GENDER_OPTIONS.map(opt => (
                      <Pressable
                        key={opt}
                        style={[styles.genderButton, gender === opt && styles.genderButtonActive]}
                        onPress={() => setGender(opt)}
                      >
                        <Text style={[styles.genderText, gender === opt && styles.genderTextActive]}>
                          {opt === 'Laki-laki' ? 'L' : 'P'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Text style={styles.label}>Tinggi Badan (cm) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="170"
                    placeholderTextColor={Colors.textMuted}
                    value={tinggiBadan}
                    onChangeText={setTinggiBadan}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.halfField}>
                  <Text style={styles.label}>Berat Badan (kg) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="70"
                    placeholderTextColor={Colors.textMuted}
                    value={beratBadan}
                    onChangeText={setBeratBadan}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <Text style={styles.label}>Riwayat Keluarga Obesitas *</Text>
              <View style={styles.optionRow}>
                {['Tidak', 'Ya'].map(opt => (
                  <Pressable
                    key={opt}
                    style={[styles.optionButton, riwayatKeluarga === opt && styles.optionButtonActive]}
                    onPress={() => setRiwayatKeluarga(opt)}
                  >
                    <Text style={[styles.optionText, riwayatKeluarga === opt && styles.optionTextActive]}>
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Kebiasaan Merokok *</Text>
              <View style={styles.optionRow}>
                {['Tidak', 'Ya'].map(opt => (
                  <Pressable
                    key={opt}
                    style={[styles.optionButton, merokok === opt && styles.optionButtonActive]}
                    onPress={() => setMerokok(opt)}
                  >
                    <Text style={[styles.optionText, merokok === opt && styles.optionTextActive]}>
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ marginTop: Spacing.base }}>
                <CustomButton
                  title="Lanjut ke Pola Konsumsi"
                  onPress={handleNext}
                  variant="primary"
                  disabled={!isStep1Filled}
                  iconName="arrow-forward"
                />
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Form 2: Pola Konsumsi & Hidrasi</Text>

              <Text style={styles.label}>Konsumsi Sayur & Buah (FCVC)</Text>
              <View style={styles.activityRow}>
                {FCVC_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.activityButton, fcvc === opt.value && styles.activityButtonActive]}
                    onPress={() => setFcvc(opt.value)}
                  >
                    <Text style={[styles.activityText, fcvc === opt.value && styles.activityTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Sering Makan Tinggi Kalori / Cepat Saji (FAVC)</Text>
              <View style={styles.optionRow}>
                {[
                  { label: 'Tidak', value: false },
                  { label: 'Ya', value: true },
                ].map(opt => (
                  <Pressable
                    key={opt.label}
                    style={[styles.optionButton, favc === opt.value && styles.optionButtonActive]}
                    onPress={() => setFavc(opt.value)}
                  >
                    <Text style={[styles.optionText, favc === opt.value && styles.optionTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Frekuensi Makan Utama per Hari (NCP)</Text>
              <View style={styles.frequencyRow}>
                {NCP_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.freqButton, ncp === opt.value && styles.freqButtonActive]}
                    onPress={() => setNcp(opt.value)}
                  >
                    <Text style={[styles.freqText, ncp === opt.value && styles.freqTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Konsumsi Air Putih (CH2O, Liter/Hari) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: 2.0"
                placeholderTextColor={Colors.textMuted}
                value={ch2o}
                onChangeText={setCh2o}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Kebiasaan Ngemil Antar Makan (CAEC)</Text>
              <View style={styles.frequencyRow}>
                {FREQ_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.freqButton, caec === opt.value && styles.freqButtonActive]}
                    onPress={() => setCaec(opt.value)}
                  >
                    <Text style={[styles.freqText, caec === opt.value && styles.freqTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Memantau Asupan Kalori Harian (SCC)</Text>
              <View style={styles.optionRow}>
                {[
                  { label: 'Tidak', value: false },
                  { label: 'Ya', value: true },
                ].map(opt => (
                  <Pressable
                    key={opt.label}
                    style={[styles.optionButton, scc === opt.value && styles.optionButtonActive]}
                    onPress={() => setScc(opt.value)}
                  >
                    <Text style={[styles.optionText, scc === opt.value && styles.optionTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ marginTop: Spacing.base }}>
                <CustomButton
                  title="Lanjut ke Gaya Hidup"
                  onPress={handleNext}
                  variant="primary"
                  disabled={!isStep2Filled}
                  iconName="arrow-forward"
                />
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Form 3: Aktivitas & Gaya Hidup</Text>

              <Text style={styles.label}>Frekuensi Aktivitas Fisik / Olahraga (FAF)</Text>
              <View style={styles.frequencyRow}>
                {FAF_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.freqButton, faf === opt.value && styles.freqButtonActive]}
                    onPress={() => setFaf(opt.value)}
                  >
                    <Text style={[styles.freqText, faf === opt.value && styles.freqTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Durasi Layar / Gadget per Hari (TUE)</Text>
              <View style={styles.activityRow}>
                {TUE_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.activityButton, tue === opt.value && styles.activityButtonActive]}
                    onPress={() => setTue(opt.value)}
                  >
                    <Text style={[styles.activityText, tue === opt.value && styles.activityTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Konsumsi Alkohol (CALC)</Text>
              <View style={styles.frequencyRow}>
                {FREQ_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.freqButton, calc === opt.value && styles.freqButtonActive]}
                    onPress={() => setCalc(opt.value)}
                  >
                    <Text style={[styles.freqText, calc === opt.value && styles.freqTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Transportasi Utama Harian (MTRANS)</Text>
              <View style={styles.frequencyRow}>
                {MTRANS_OPTIONS.map(opt => (
                  <Pressable
                    key={opt.value}
                    style={[styles.freqButton, mtrans === opt.value && styles.freqButtonActive]}
                    onPress={() => setMtrans(opt.value)}
                  >
                    <Text style={[styles.freqText, mtrans === opt.value && styles.freqTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Catatan Tambahan (Opsional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: tidur 7 jam, stres ringan"
                placeholderTextColor={Colors.textMuted}
                value={catatan}
                onChangeText={setCatatan}
              />

              <View style={{ marginTop: Spacing.base }}>
                <CustomButton
                  title={calculating ? 'Menyimpan & Menganalisis...' : 'Selesai & Lihat Hasil'}
                  onPress={handleNext}
                  variant="primary"
                  disabled={calculating}
                  iconName="assessment"
                />
              </View>
            </View>
          )}
        </ScrollView>
      </View>

      <CustomAlert
        visible={alertVisible}
        type={alertType}
        title={alertTitle}
        message={alertMessage}
        buttons={alertButtons}
      />
    </>
  );
}
