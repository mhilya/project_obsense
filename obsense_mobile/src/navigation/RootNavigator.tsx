import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import AssessmentResultScreen from '../screens/AssessmentResultScreen';
import BottomTabNavigator from './BottomTabNavigator';
import Logo from '../components/Logo';
import { RootStackParamList } from '../types/navigation';
import { validateSession } from '../utils/authStorage';
import { Colors } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: Colors.surface },
  headerTintColor: Colors.textPrimary,
  headerTitleStyle: { fontWeight: '700' as const },
  headerShadowVisible: false,
};

const RootNavigator = (): React.JSX.Element => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [initialRoute, setInitialRoute] = useState<'Login' | 'Main'>('Login');

  useEffect(() => {
    let mounted = true;
    validateSession()
      .then((isValid) => {
        if (mounted) {
          setInitialRoute(isValid ? 'Main' : 'Login');
        }
      })
      .catch(() => {
        if (mounted) {
          setInitialRoute('Login');
        }
      })
      .finally(() => {
        if (mounted) {
          setCheckingSession(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (checkingSession) {
    return (
      <View style={styles.splashContainer}>
        <Logo size="large" showText={true} />
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={styles.spinner}
        />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Main"
        component={BottomTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AssessmentResult"
        component={AssessmentResultScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  spinner: {
    marginTop: 24,
  },
});

export default RootNavigator;
