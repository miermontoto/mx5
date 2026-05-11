import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Swipeable } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/Card';
import { EditEntryModal } from '../components/EditEntryModal';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants';
import { useSettings } from '../contexts/SettingsContext';
import { MileageEntry } from '../types';
import { deleteEntry, loadData } from '../utils/storage';

export const HistoryScreen = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<any>();
  const { settings } = useSettings();
  const [entries, setEntries] = useState<MileageEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MileageEntry | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const swipeableRefs = React.useRef<{ [key: string]: Swipeable | null }>({});

  const dateLocale = i18n.language === 'es' ? es : enUS;

  const fetchData = async () => {
    const data = await loadData();
    const currentYear = new Date().getFullYear();
    const yearData = data.find((d) => d.year === currentYear);
    if (yearData) {
      setEntries([...yearData.entries].reverse());
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const handleDelete = async (item: MileageEntry) => {
    Alert.alert(t('history.deleteTitle'), t('history.deleteMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteEntry(item.id);
          fetchData();
        },
      },
    ]);
  };

  const handleEdit = (item: MileageEntry) => {
    setEditingEntry(item);
    setShowEditModal(true);
  };

  const renderRightActions = (item: MileageEntry) => (
    <View style={styles.swipeActions}>
      <TouchableOpacity
        style={[styles.swipeAction, styles.editAction]}
        onPress={() => {
          swipeableRefs.current[item.id]?.close();
          handleEdit(item);
        }}
      >
        <Ionicons name="pencil" size={16} color="#fff" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.swipeAction, styles.deleteAction]}
        onPress={() => {
          swipeableRefs.current[item.id]?.close();
          handleDelete(item);
        }}
      >
        <Ionicons name="trash" size={16} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderEntry = ({ item, index }: { item: MileageEntry; index: number }) => {
    const prevEntry = index < entries.length - 1 ? entries[index + 1] : null;
    const kmDifference = prevEntry ? item.totalKilometers - prevEntry.totalKilometers : 0;

    return (
      <Swipeable
        ref={(ref) => {
          swipeableRefs.current[item.id] = ref;
        }}
        renderRightActions={() => renderRightActions(item)}
        overshootRight={false}
      >
        <View style={styles.entryCard}>
          {/* badge de fecha plano */}
          <View style={styles.dateBadge}>
            <Text style={[styles.dayNumber, { color: settings.accentColor }]}>
              {format(new Date(item.date), 'd')}
            </Text>
            <Text style={styles.monthText}>
              {format(new Date(item.date), 'MMM', { locale: dateLocale }).toUpperCase()}
            </Text>
          </View>

          <View style={styles.entryContent}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryDate}>
                {format(
                  new Date(item.date),
                  i18n.language === 'es' ? "EEEE, d 'de' MMMM" : 'EEEE, MMMM d',
                  { locale: dateLocale }
                )}
              </Text>
              <Text style={styles.entryTime}>
                {format(new Date(item.date), 'HH:mm')}
              </Text>
            </View>

            <View style={styles.kmRow}>
              <Text style={styles.entryKm}>
                {item.totalKilometers.toLocaleString(i18n.language)}
                <Text style={styles.kmUnit}> km</Text>
              </Text>
              {prevEntry && kmDifference > 0 && (
                <Text style={[styles.kmDifference, { color: settings.accentColor }]}>
                  +{kmDifference.toLocaleString(i18n.language)}
                </Text>
              )}
            </View>

            {item.note && (
              <Text style={styles.entryNote} numberOfLines={2}>
                {item.note}
              </Text>
            )}
          </View>
        </View>
      </Swipeable>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="bar-chart-outline" size={32} color={COLORS.textDim} />
      <Text style={styles.emptyText}>{t('history.noRecords')}</Text>
      <Text style={styles.emptySubtext}>{t('history.noRecordsHint')}</Text>
    </View>
  );

  // datos del gráfico
  const chartData = useMemo(() => {
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const startDate = new Date(settings.startDate);
    const today = new Date();
    const timeSpan = today.getTime() - startDate.getTime();

    const pointCount = 10;
    const labels: string[] = [];
    const actualKm: number[] = [];
    const targetKm: number[] = [];

    for (let i = 0; i < pointCount; i++) {
      const progress = i / (pointCount - 1);
      const pointTime = startDate.getTime() + timeSpan * progress;
      const pointDate = new Date(pointTime);

      labels.push(format(pointDate, 'd/M'));

      const daysPassed = Math.max(0, (pointTime - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const totalDays = 365;
      const progressRatio = Math.min(1, daysPassed / totalDays);
      const targetValue =
        (settings.initialKilometers || 0) + progressRatio * settings.yearlyLimit;
      targetKm.push(Math.round(targetValue));

      let kmValue = settings.initialKilometers || 0;
      for (const entry of sortedEntries) {
        if (new Date(entry.date).getTime() <= pointTime) {
          kmValue = entry.totalKilometers;
        } else {
          break;
        }
      }
      actualKm.push(kmValue);
    }

    return {
      labels,
      datasets: [
        { data: actualKm, color: () => settings.accentColor, strokeWidth: 1.5 },
        {
          data: targetKm,
          color: () => COLORS.textDim,
          strokeWidth: 1,
          withDots: false,
        },
      ],
      legend: [t('history.actual'), t('history.target')],
    };
  }, [entries, settings, t]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('history.title')}</Text>
        <Text style={[styles.headerYear, { color: settings.accentColor }]}>
          {new Date().getFullYear()}
        </Text>
      </View>

      <FlatList
        data={entries}
        renderItem={renderEntry}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          chartData ? (
            <Card style={styles.chartContainer}>
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>{t('history.chartTitle')}</Text>
                <View style={styles.legend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendBar, { backgroundColor: settings.accentColor }]} />
                    <Text style={styles.legendText}>{t('history.actual')}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendBar, { backgroundColor: COLORS.textDim }]} />
                    <Text style={styles.legendText}>{t('history.target')}</Text>
                  </View>
                </View>
              </View>
              <LineChart
                data={chartData}
                width={screenWidth - SPACING.lg * 2 - SPACING.lg * 2}
                height={180}
                yAxisSuffix=""
                fromZero
                bezier={false}
                chartConfig={{
                  backgroundColor: 'transparent',
                  backgroundGradientFrom: COLORS.card,
                  backgroundGradientTo: COLORS.card,
                  backgroundGradientFromOpacity: 0,
                  backgroundGradientToOpacity: 0,
                  decimalPlaces: 0,
                  color: () => COLORS.textMuted,
                  labelColor: () => COLORS.textDim,
                  propsForDots: {
                    r: '2',
                    strokeWidth: '0',
                    fill: settings.accentColor,
                  },
                  propsForBackgroundLines: {
                    stroke: COLORS.border,
                    strokeWidth: 1,
                  },
                  propsForLabels: {
                    fontFamily: FONTS.mono as string,
                    fontSize: 9,
                  },
                }}
                style={styles.chart}
                withInnerLines
                withOuterLines={false}
                withVerticalLines={false}
                withHorizontalLabels
                withVerticalLabels
                segments={4}
              />
            </Card>
          ) : null
        }
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.textMuted}
            progressBackgroundColor={COLORS.card}
          />
        }
      />

      <FloatingActionButton onPress={() => navigation.navigate('AddEntry')} />

      <EditEntryModal
        visible={showEditModal}
        entry={editingEntry}
        onClose={() => {
          setShowEditModal(false);
          setEditingEntry(null);
        }}
        onSave={() => fetchData()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  headerTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  headerYear: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 100,
  },
  chartContainer: {
    marginBottom: SPACING.md,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  chartTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  legend: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendBar: {
    width: 8,
    height: 2,
  },
  legendText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chart: {
    marginLeft: -SPACING.md,
  },
  entryCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  dateBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  dayNumber: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
    lineHeight: 18,
  },
  monthText: {
    fontFamily: FONTS.mono,
    fontSize: 8,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginTop: 2,
  },
  entryContent: {
    flex: 1,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  entryDate: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    flex: 1,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  entryTime: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textDim,
    marginLeft: SPACING.sm,
    fontVariant: ['tabular-nums'] as any,
  },
  kmRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 2,
  },
  entryKm: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    fontVariant: ['tabular-nums'] as any,
  },
  kmUnit: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  kmDifference: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'] as any,
    marginLeft: SPACING.sm,
  },
  entryNote: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.text,
    marginTop: SPACING.md,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  emptySubtext: {
    fontFamily: FONTS.sans,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  swipeActions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: SPACING.sm,
  },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 56,
  },
  editAction: {
    backgroundColor: COLORS.excellent,
  },
  deleteAction: {
    backgroundColor: COLORS.danger,
  },
});
