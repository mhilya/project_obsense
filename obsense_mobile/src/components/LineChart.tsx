import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Modal, ScrollView, Pressable } from 'react-native';
import Svg, { Polyline, Circle, Defs, LinearGradient, Stop, Polygon, Text as SvgText } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Colors, FontSize, FontWeight, Spacing } from '../theme';

interface DataPoint {
  date: string;
  weight: number;
  bmi?: number;
}

interface LineChartProps {
  data: DataPoint[];
  compact?: boolean;
}

const CHART_WIDTH = Dimensions.get('window').width - 64; // More padding for Y-axis labels
const CHART_HEIGHT = 300; // INCREASED MORE for rotated date labels
const PADDING = 40; // Increased for Y-axis labels
const BOTTOM_PADDING = 100; // EVEN MORE space for rotated dates
const LEFT_PADDING = 50; // Extra space for Y-axis values

// Fullscreen chart dimensions
const SCREEN_WIDTH = Dimensions.get('window').width;
const FULLSCREEN_CHART_HEIGHT = 450; // INCREASED MORE for rotated labels
const FULLSCREEN_LEFT_PADDING = 60;
const FULLSCREEN_BOTTOM_PADDING = 110; // EVEN MORE padding for fullscreen rotated labels
const MIN_POINT_SPACING = 80; // Minimum 80px between points to prevent label overlap

export default function LineChart({ data, compact = false }: LineChartProps) {
  const [showFullscreen, setShowFullscreen] = useState(false);
  
  const visibleData = compact ? data.slice(-4) : data.slice(-7); // Max 7 points for readability
  const fullData = data; // All data for fullscreen view
  
  if (visibleData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Belum ada data untuk ditampilkan</Text>
      </View>
    );
  }

  const renderChart = (chartData: DataPoint[], isFullscreen: boolean = false) => {
    // Calculate dynamic width for fullscreen to prevent label overlap
    const chartWidth = isFullscreen 
      ? Math.max(SCREEN_WIDTH - 48, chartData.length * MIN_POINT_SPACING + FULLSCREEN_LEFT_PADDING)
      : CHART_WIDTH;
    const chartHeight = isFullscreen ? FULLSCREEN_CHART_HEIGHT : CHART_HEIGHT;
    const leftPadding = isFullscreen ? FULLSCREEN_LEFT_PADDING : LEFT_PADDING;
    
    // Use BMI values if available, otherwise use weight
    const values = chartData.map(d => d.bmi ?? d.weight);
    const minValue = Math.floor(Math.min(...values)) - 2;
    const maxValue = Math.ceil(Math.max(...values)) + 2;
    const range = maxValue - minValue;

    // Generate Y-axis labels (4 steps)
    const yAxisSteps = 4;
    const yAxisLabels = Array.from({ length: yAxisSteps + 1 }, (_, i) => {
      const value = minValue + (range * i) / yAxisSteps;
      return value.toFixed(1);
    }).reverse();

    // Generate points for the line
    const graphWidth = chartWidth - leftPadding;
    const topPadding = PADDING;
    const bottomPadding = isFullscreen ? FULLSCREEN_BOTTOM_PADDING : BOTTOM_PADDING;
    const graphHeight = chartHeight - topPadding - bottomPadding;
    
    const points = chartData.map((item, index) => {
      const value = item.bmi ?? item.weight;
      const x =
        chartData.length === 1
          ? leftPadding + graphWidth / 2
          : leftPadding + (index / (chartData.length - 1)) * graphWidth;
      const y = topPadding + ((maxValue - value) / range) * graphHeight;
      return { x, y, value };
    });

    const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
    const polygonPoints = `${leftPadding},${chartHeight - bottomPadding} ${polylinePoints} ${chartWidth},${chartHeight - bottomPadding}`;

    // Generate grid lines
    const gridLines = yAxisLabels.map((_, index) => {
      const y = topPadding + (graphHeight * index) / yAxisSteps;
      return y;
    });

    return (
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <LinearGradient id={`chartGradient${isFullscreen ? 'Full' : ''}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Colors.primary} stopOpacity="0.3" />
            <Stop offset="1" stopColor={Colors.primary} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>

        {/* Grid lines with Y-axis labels */}
        {gridLines.map((y, index) => (
          <React.Fragment key={index}>
            <Polyline
              points={`${leftPadding},${y} ${chartWidth},${y}`}
              stroke={Colors.border}
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <SvgText
              x={leftPadding - 10}
              y={y + 4}
              fontSize={isFullscreen ? "12" : "11"}
              fill={Colors.textSecondary}
              textAnchor="end"
              fontWeight="500"
            >
              {yAxisLabels[index]}
            </SvgText>
          </React.Fragment>
        ))}

        {/* Gradient fill area */}
        <Polygon
          points={polygonPoints}
          fill={`url(#chartGradient${isFullscreen ? 'Full' : ''})`}
        />

        {/* Line */}
        <Polyline
          points={polylinePoints}
          stroke={Colors.primary}
          strokeWidth={isFullscreen ? "4" : "3"}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Data points with values */}
        {points.map((point, index) => (
          <React.Fragment key={index}>
            <Circle
              cx={point.x}
              cy={point.y}
              r={isFullscreen ? "7" : "6"}
              fill={Colors.white}
              stroke={Colors.primary}
              strokeWidth={isFullscreen ? "4" : "3"}
            />
            {/* Value label above point */}
            <SvgText
              x={point.x}
              y={point.y - (isFullscreen ? 18 : 15)}
              fontSize={isFullscreen ? "12" : "11"}
              fontWeight="700"
              fill={Colors.primary}
              textAnchor="middle"
            >
              {point.value.toFixed(1)}
            </SvgText>
          </React.Fragment>
        ))}

        {/* X-axis date labels inside SVG - rotated to prevent overlap */}
        {points.map((point, index) => {
          // For fullscreen: show every 2nd or 3rd label depending on data count
          // For regular: show all labels
          if (isFullscreen && chartData.length > 10) {
            const skipInterval = chartData.length > 20 ? 3 : 2;
            if (index % skipInterval !== 0 && index !== chartData.length - 1) {
              return null; // Skip this label
            }
          }
          
          return (
            <SvgText
              key={`label-${index}`}
              x={point.x}
              y={chartHeight - (isFullscreen ? 45 : 40)} // Move labels EVEN MORE up from bottom
              fontSize={isFullscreen ? "11" : "9"}
              fill={Colors.textSecondary}
              textAnchor="end"
              fontWeight="500"
              rotation="-45"
              origin={`${point.x}, ${chartHeight - (isFullscreen ? 45 : 40)}`}
            >
              {chartData[index].date}
            </SvgText>
          );
        })}
      </Svg>
    );
  };

  return (
    <>
      {/* Regular Chart - Touchable */}
      <TouchableOpacity 
        style={styles.container}
        onPress={() => setShowFullscreen(true)}
        activeOpacity={0.8}
      >
        {renderChart(visibleData, false)}
        
        {/* Expand Icon Hint */}
        {data.length > 7 && (
          <View style={styles.expandHint}>
            <Icon name="fullscreen" size={16} color={Colors.primary} />
            <Text style={styles.expandText}>Tap untuk lihat semua data</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Fullscreen Modal */}
      <Modal
        visible={showFullscreen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFullscreen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Grafik Tren BMI Lengkap</Text>
              <TouchableOpacity
                onPress={() => setShowFullscreen(false)}
                style={styles.closeButton}
              >
                <Icon name="close" size={28} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Stats Summary */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Total Data</Text>
                <Text style={styles.statValue}>{fullData.length} poin</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>BMI Tertinggi</Text>
                <Text style={styles.statValue}>
                  {Math.max(...fullData.map(d => d.bmi ?? d.weight)).toFixed(1)}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>BMI Terendah</Text>
                <Text style={styles.statValue}>
                  {Math.min(...fullData.map(d => d.bmi ?? d.weight)).toFixed(1)}
                </Text>
              </View>
            </View>

            {/* Scrollable Chart */}
            <ScrollView 
              horizontal
              showsHorizontalScrollIndicator={true}
              contentContainerStyle={styles.scrollContent}
            >
              {renderChart(fullData, true)}
            </ScrollView>

            {/* Close Button */}
            <Pressable
              style={styles.closeModalButton}
              onPress={() => setShowFullscreen(false)}
            >
              <Text style={styles.closeModalText}>Tutup</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.base,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.sm,
    paddingBottom: Spacing.xl, // Even more bottom padding for rotated labels
  },
  emptyContainer: {
    height: CHART_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  expandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
    paddingVertical: Spacing.xs,
    gap: 6,
  },
  expandText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.base,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
    backgroundColor: Colors.background,
    marginHorizontal: Spacing.lg,
    borderRadius: 12,
    marginBottom: Spacing.base,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
    paddingBottom: Spacing.xxxl, // Extra large bottom padding for rotated labels (48px)
  },
  closeModalButton: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.base,
    paddingVertical: Spacing.base,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeModalText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
});
