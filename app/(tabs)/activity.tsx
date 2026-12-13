import { router } from 'expo-router';
import {
  ArrowDownUp,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { OceanCard } from '@/components/common/OceanCard';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { TransactionRow } from '@/components/transactions/TransactionRow';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/constants/categories';
import {
  OceanBreezeColors,
  OceanBreezeRadii,
  OceanBreezeSpacing,
} from '@/constants/theme';
import { useSpendWise } from '@/hooks/useSpendWise';
import { Transaction } from '@/types/finance';
import { formatCurrency } from '@/utils/currency';
import { formatDisplayDate, getPeriodRange, isDateInRange } from '@/utils/date';

type TypeFilter = 'all' | 'expense' | 'income';
type DateFilter = 'all' | 'this_week' | 'this_month' | 'last_month';
type SortOption = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';

const SORT_LABELS: Record<SortOption, string> = {
  date_desc: 'Newest',
  date_asc: 'Oldest',
  amount_desc: 'Highest',
  amount_asc: 'Lowest',
};

const SORT_CYCLE: SortOption[] = ['date_desc', 'date_asc', 'amount_desc', 'amount_asc'];

export default function ActivityScreen() {
  const { transactions, settings, deleteTransaction } = useSpendWise();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  const currency = settings.currency;

  const categories = useMemo(() => {
    if (typeFilter === 'expense') return ['All', ...EXPENSE_CATEGORIES];
    if (typeFilter === 'income') return ['All', ...INCOME_CATEGORIES];
    const unique = Array.from(
      new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
    );
    return ['All', ...unique];
  }, [typeFilter]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const range =
      dateFilter === 'all' ? null : getPeriodRange(dateFilter);

    return transactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
        if (range && !isDateInRange(t.date, range)) return false;
        if (query) {
          const hay =
            `${t.description} ${t.category} ${t.paymentMethod} ${t.amount}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'date_asc':
            return a.date.localeCompare(b.date);
          case 'amount_desc':
            return b.amount - a.amount;
          case 'amount_asc':
            return a.amount - b.amount;
          case 'date_desc':
          default:
            return b.date.localeCompare(a.date);
        }
      });
  }, [transactions, search, typeFilter, dateFilter, categoryFilter, sortBy]);

  const sections = useMemo(() => {
    if (sortBy === 'amount_desc' || sortBy === 'amount_asc') {
      return filtered.length > 0
        ? [
            {
              title: `Sorted by ${SORT_LABELS[sortBy]} Amount`,
              dateIso: '',
              net: filtered.reduce(
                (acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount),
                0
              ),
              data: filtered,
            },
          ]
        : [];
    }

    const groups: Record<string, Transaction[]> = {};
    for (const txn of filtered) {
      if (!groups[txn.date]) groups[txn.date] = [];
      groups[txn.date].push(txn);
    }
    return Object.entries(groups).map(([dateIso, data]) => ({
      title: formatDisplayDate(dateIso),
      dateIso,
      net: data.reduce(
        (acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount),
        0
      ),
      data,
    }));
  }, [filtered, sortBy]);

  const cycleSort = () => {
    const idx = SORT_CYCLE.indexOf(sortBy);
    setSortBy(SORT_CYCLE[(idx + 1) % SORT_CYCLE.length]);
  };

  const confirmDelete = (txn: Transaction) => {
    Alert.alert(
      'Delete Transaction',
      `Remove "${txn.description || txn.category}" (${formatCurrency(txn.amount, currency)})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteTransaction(txn.id),
        },
      ]
    );
  };

  return (
    <ScreenWrapper>
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.screenTitle}>Activity</Text>
          <Text style={styles.screenSub}>
            {filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable onPress={cycleSort} style={styles.sortPill}>
            <ArrowDownUp size={14} color={OceanBreezeColors.primaryBlue} />
            <Text style={styles.sortText}>{SORT_LABELS[sortBy]}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/transaction/add')}
            style={styles.addSmallBtn}>
            <Plus size={16} color={OceanBreezeColors.white} />
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Search size={17} color={OceanBreezeColors.secondaryText} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search description, category, method..."
            placeholderTextColor={OceanBreezeColors.secondaryText}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <X size={16} color={OceanBreezeColors.secondaryText} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersBlock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {(['all', 'expense', 'income'] as TypeFilter[]).map((type) => {
            const active = typeFilter === type;
            return (
              <Pressable
                key={type}
                onPress={() => {
                  setTypeFilter(type);
                  setCategoryFilter('All');
                }}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {type === 'all' ? 'All Types' : type === 'expense' ? 'Expenses' : 'Income'}
                </Text>
              </Pressable>
            );
          })}

          <View style={styles.dividerDot} />

          {(
            [
              { key: 'all', label: 'All Dates' },
              { key: 'this_week', label: 'This Week' },
              { key: 'this_month', label: 'This Month' },
              { key: 'last_month', label: 'Last Month' },
            ] as { key: DateFilter; label: string }[]
          ).map((df) => {
            const active = dateFilter === df.key;
            return (
              <Pressable
                key={df.key}
                onPress={() => setDateFilter(df.key)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {df.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {categories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategoryFilter(cat)}
                style={[styles.catChip, active && styles.catChipActive]}>
                <Text
                  style={[styles.catChipText, active && styles.catChipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Grouped Transaction List */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text
              style={[
                styles.sectionNet,
                {
                  color:
                    section.net >= 0
                      ? OceanBreezeColors.incomeGreen
                      : OceanBreezeColors.expenseCoral,
                },
              ]}>
              {formatCurrency(section.net, currency, { showSign: true })}
            </Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemRowWrap}>
            <View style={{ flex: 1 }}>
              <TransactionRow
                transaction={item}
                currency={currency}
                showDate={sortBy === 'amount_desc' || sortBy === 'amount_asc'}
                onPress={() => router.push(`/transaction/${item.id}`)}
              />
            </View>
            <Pressable
              accessibilityLabel="Delete transaction"
              onPress={() => confirmDelete(item)}
              style={styles.deleteBtn}>
              <Trash2 size={16} color={OceanBreezeColors.expenseCoral} />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <OceanCard style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matching transactions</Text>
            <Text style={styles.emptySub}>
              Try adjusting your search or filter selections, or tap + to add one.
            </Text>
          </OceanCard>
        }
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingTop: 10,
    paddingBottom: 10,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  screenSub: {
    fontSize: 12.5,
    fontWeight: '500',
    color: OceanBreezeColors.secondaryText,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: OceanBreezeRadii.pill,
  },
  sortText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: OceanBreezeColors.primaryBlue,
  },
  addSmallBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: OceanBreezeColors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderRadius: OceanBreezeRadii.input,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: OceanBreezeColors.primaryText,
    padding: 0,
  },
  filtersBlock: {
    gap: 6,
    marginBottom: 6,
  },
  filterRow: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    gap: 7,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.primaryCard,
    borderWidth: 1,
    borderColor: OceanBreezeColors.border,
  },
  chipActive: {
    backgroundColor: OceanBreezeColors.primaryBlue,
    borderColor: OceanBreezeColors.primaryBlue,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: OceanBreezeColors.secondaryText,
  },
  chipTextActive: {
    color: OceanBreezeColors.white,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: OceanBreezeColors.lightCyan,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: OceanBreezeRadii.pill,
    backgroundColor: OceanBreezeColors.secondaryCard,
  },
  catChipActive: {
    backgroundColor: OceanBreezeColors.deepBlue,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: OceanBreezeColors.deepBlue,
  },
  catChipTextActive: {
    color: OceanBreezeColors.white,
  },
  listContent: {
    paddingHorizontal: OceanBreezeSpacing.screenHorizontal,
    paddingBottom: OceanBreezeSpacing.bottomTabClearance,
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: OceanBreezeColors.secondaryText,
  },
  sectionNet: {
    fontSize: 13,
    fontWeight: '700',
  },
  itemRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteBtn: {
    width: 38,
    height: 44,
    borderRadius: 12,
    backgroundColor: OceanBreezeColors.expenseCoralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 24,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: OceanBreezeColors.primaryText,
  },
  emptySub: {
    fontSize: 13,
    color: OceanBreezeColors.secondaryText,
    textAlign: 'center',
  },
});
