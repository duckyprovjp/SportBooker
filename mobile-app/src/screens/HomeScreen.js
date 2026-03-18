import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Image, StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api } from '../api';

export default function HomeScreen({ navigation }) {
  const [venues, setVenues] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('');

  const loadVenues = async () => {
    try {
      const data = await api.get('/facilities');
      setVenues(data);
      setFiltered(data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadVenues();
  }, []);

  useEffect(() => {
    let result = venues;
    if (sportFilter) result = result.filter(v => v.sport_type === sportFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(q) || v.address.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [search, sportFilter, venues]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadVenues();
  }, []);

  const sportChips = [
    { label: '🏆 Tất cả', value: '' },
    { label: '⚽ Bóng đá', value: 'FOOTBALL' },
    { label: '🏸 Cầu lông', value: 'BADMINTON' },
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerLogo}>🏟️ SportBooker</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.getParent()?.navigate('Chat')}
          >
            <Text style={{ fontSize: 18 }}>💬</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.getParent()?.navigate('Profile')}
          >
            <Text style={{ fontSize: 18 }}>👤</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Search */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm sân thể thao gần bạn..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {sportChips.map(chip => (
            <TouchableOpacity
              key={chip.value}
              style={[styles.chip, sportFilter === chip.value && styles.chipActive]}
              onPress={() => setSportFilter(chip.value)}
            >
              <Text style={[styles.chipText, sportFilter === chip.value && styles.chipTextActive]}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Section Title */}
        <Text style={styles.sectionTitle}>⭐ Sân nổi bật</Text>

        {/* Venue List */}
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Không tìm thấy sân nào</Text>
          </View>
        ) : (
          filtered.map(venue => (
            <TouchableOpacity
              key={venue._id}
              style={styles.venueCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('VenueDetail', { id: venue._id })}
            >
              <Image
                source={{ uri: venue.images?.[0] || 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?w=800' }}
                style={styles.venueImage}
              />
              <View style={styles.venueInfo}>
                <View style={styles.badgeRow}>
                  <View style={[styles.badge, venue.sport_type === 'FOOTBALL' ? styles.badgeFootball : styles.badgeBadminton]}>
                    <Text style={[styles.badgeText, { color: venue.sport_type === 'FOOTBALL' ? Colors.accent : Colors.info }]}>
                      {venue.sport_type === 'FOOTBALL' ? '⚽ Bóng đá' : '🏸 Cầu lông'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.venueName}>{venue.name}</Text>
                <Text style={styles.venueAddress}>📍 {venue.address}</Text>
                <View style={styles.venueMeta}>
                  <Text style={styles.venueRating}>
                    ⭐ {venue.rating}{' '}
                    <Text style={styles.venueReviews}>({venue.total_reviews})</Text>
                  </Text>
                  <Text style={styles.venueTime}>🕐 {venue.open_time} - {venue.close_time}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: 'rgba(10,10,26,0.85)',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLogo: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.extrabold,
    color: Colors.primaryLight,
  },
  headerActions: { flexDirection: 'row', gap: 12 },
  headerBtn: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  scrollContent: { padding: Spacing.xl, paddingBottom: 100 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingHorizontal: 16, marginBottom: 16,
  },
  searchIcon: { fontSize: 18, marginRight: 8, color: Colors.textMuted },
  searchInput: {
    flex: 1, paddingVertical: 14,
    color: Colors.text, fontSize: FontSize.base,
  },
  chips: { marginBottom: 16 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: Radius.xl, borderWidth: 1,
    borderColor: Colors.border, backgroundColor: Colors.bgCard,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: Colors.primary, borderColor: 'transparent',
  },
  chipText: {
    fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSec,
  },
  chipTextActive: { color: Colors.white },
  sectionTitle: {
    fontSize: FontSize.xl, fontWeight: FontWeight.bold,
    marginBottom: 16, color: Colors.text,
  },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.base },
  venueCard: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, overflow: 'hidden',
    marginBottom: 16,
  },
  venueImage: { width: '100%', height: 180 },
  venueInfo: { padding: 16 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeFootball: { backgroundColor: 'rgba(0,206,201,0.15)' },
  badgeBadminton: { backgroundColor: 'rgba(116,185,255,0.15)' },
  badgeText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  venueName: {
    fontSize: FontSize.lg, fontWeight: FontWeight.semibold,
    color: Colors.text, marginBottom: 6,
  },
  venueAddress: {
    fontSize: FontSize.md, color: Colors.textSec, marginBottom: 10,
  },
  venueMeta: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  venueRating: {
    fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.warning,
  },
  venueReviews: {
    color: Colors.textMuted, fontWeight: FontWeight.normal, fontSize: 12,
  },
  venueTime: { fontSize: 12, color: Colors.textSec },
});
