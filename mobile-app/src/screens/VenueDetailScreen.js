import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Image,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api, formatVND } from '../api';

export default function VenueDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [facility, setFacility] = useState(null);
  const [pitches, setPitches] = useState([]);
  const [selectedPitch, setSelectedPitch] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Generate next 7 days for date picker
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push({
      value: d.toISOString().split('T')[0],
      weekday: d.toLocaleDateString('vi-VN', { weekday: 'short' }),
      day: d.getDate(),
      month: d.getMonth() + 1,
    });
  }

  useEffect(() => {
    loadDetail();
  }, []);

  useEffect(() => {
    if (selectedPitch) loadSlots();
  }, [selectedPitch, selectedDate]);

  const loadDetail = async () => {
    try {
      const [fac, pit] = await Promise.all([
        api.get(`/facilities/${id}`),
        api.get(`/pitches?facility_id=${id}`),
      ]);
      setFacility(fac);
      setPitches(pit);
      if (pit.length > 0) setSelectedPitch(pit[0]);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async () => {
    if (!selectedPitch) return;
    setSlotsLoading(true);
    try {
      const data = await api.get(`/bookings/slots?pitch_id=${selectedPitch._id}&date=${selectedDate}`);
      setSlots(data);
      setSelectedSlots([]);
    } catch (err) {
      console.log(err.message);
    } finally {
      setSlotsLoading(false);
    }
  };

  const toggleSlot = (time, available) => {
    if (!available) return;
    setSelectedSlots(prev => {
      if (prev.includes(time)) return prev.filter(t => t !== time);
      return [...prev, time].sort();
    });
  };

  const openPayment = () => {
    if (selectedSlots.length === 0) return;
    navigation.navigate('Payment', {
      facility,
      pitch: selectedPitch,
      date: selectedDate,
      slots: selectedSlots,
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!facility) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{facility.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Gallery */}
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.gallery}>
          {facility.images?.map((img, i) => (
            <Image key={i} source={{ uri: img }} style={styles.galleryImage} />
          ))}
        </ScrollView>

        {/* Info */}
        <Text style={styles.facilityName}>{facility.name}</Text>
        <Text style={styles.facilityAddress}>📍 {facility.address}</Text>

        <View style={styles.infoRow}>
          <View style={[styles.badge, facility.sport_type === 'FOOTBALL' ? styles.badgeFootball : styles.badgeBadminton]}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: facility.sport_type === 'FOOTBALL' ? Colors.accent : Colors.info }}>
              {facility.sport_type === 'FOOTBALL' ? '⚽ Bóng đá' : '🏸 Cầu lông'}
            </Text>
          </View>
          <Text style={styles.ratingText}>⭐ {facility.rating} ({facility.total_reviews} đánh giá)</Text>
        </View>

        <Text style={styles.description}>{facility.description}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>🕐 {facility.open_time} - {facility.close_time}</Text>
          <Text style={styles.metaText}>📞 {facility.phone}</Text>
        </View>

        {/* Select Pitch */}
        <Text style={styles.sectionTitle}>🏟️ Chọn sân</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {pitches.map((p, i) => (
            <TouchableOpacity
              key={p._id}
              style={[styles.chip, selectedPitch?._id === p._id && styles.chipActive]}
              onPress={() => { setSelectedPitch(p); setSelectedSlots([]); }}
            >
              <Text style={[styles.chipText, selectedPitch?._id === p._id && styles.chipTextActive]}>
                {p.pitch_name} - {formatVND(p.price_per_hour)}/h
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Select Date */}
        <Text style={styles.sectionTitle}>📅 Chọn ngày</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
          {dates.map(d => (
            <TouchableOpacity
              key={d.value}
              style={[styles.dateCard, selectedDate === d.value && styles.dateCardActive]}
              onPress={() => { setSelectedDate(d.value); setSelectedSlots([]); }}
            >
              <Text style={[styles.dateWeekday, selectedDate === d.value && styles.dateTextActive]}>{d.weekday}</Text>
              <Text style={[styles.dateDay, selectedDate === d.value && styles.dateTextActive]}>{d.day}</Text>
              <Text style={[styles.dateMonth, selectedDate === d.value && styles.dateTextActive]}>T{d.month}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Time Slots */}
        <Text style={styles.sectionTitle}>🕐 Chọn khung giờ</Text>
        {slotsLoading ? (
          <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.slotsGrid}>
            {slots.map(s => (
              <TouchableOpacity
                key={s.time}
                style={[
                  styles.slot,
                  !s.available && styles.slotBooked,
                  s.is_peak && s.available && styles.slotPeak,
                  selectedSlots.includes(s.time) && styles.slotSelected,
                ]}
                disabled={!s.available}
                onPress={() => toggleSlot(s.time, s.available)}
              >
                <Text style={[styles.slotTime, selectedSlots.includes(s.time) && { color: '#fff' }]}>{s.time}</Text>
                <Text style={[
                  styles.slotPrice,
                  s.is_peak && s.available && { color: Colors.warning },
                  selectedSlots.includes(s.time) && { color: 'rgba(255,255,255,0.8)' },
                ]}>
                  {formatVND(s.price)}
                </Text>
                {!s.available && <Text style={styles.slotBookedText}>Đã đặt</Text>}
                {s.is_peak && s.available && <Text style={styles.slotPeakText}>Giờ vàng</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Book Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.bookBtn, selectedSlots.length === 0 && styles.bookBtnDisabled]}
          disabled={selectedSlots.length === 0}
          onPress={openPayment}
          activeOpacity={0.8}
        >
          <Text style={styles.bookBtnText}>
            {selectedSlots.length > 0
              ? `Đặt sân ngay (${selectedSlots.length} giờ)`
              : 'Chọn khung giờ để đặt sân'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingTop: 50, paddingBottom: 16,
    backgroundColor: 'rgba(10,10,26,0.85)', borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontSize: 20, color: Colors.text },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text, flex: 1, textAlign: 'center' },
  scrollContent: { paddingBottom: 100 },
  gallery: { marginBottom: 16 },
  galleryImage: { width: 360, height: 220, marginRight: 4 },
  facilityName: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text, paddingHorizontal: Spacing.xl, marginBottom: 8 },
  facilityAddress: { fontSize: FontSize.base, color: Colors.textSec, paddingHorizontal: Spacing.xl, marginBottom: 16 },
  infoRow: { flexDirection: 'row', gap: 16, paddingHorizontal: Spacing.xl, marginBottom: 16, alignItems: 'center' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeFootball: { backgroundColor: 'rgba(0,206,201,0.15)' },
  badgeBadminton: { backgroundColor: 'rgba(116,185,255,0.15)' },
  ratingText: { color: Colors.warning, fontWeight: FontWeight.semibold },
  description: { fontSize: FontSize.base, lineHeight: 24, color: Colors.textSec, paddingHorizontal: Spacing.xl, marginBottom: 20 },
  metaRow: { flexDirection: 'row', gap: 16, paddingHorizontal: Spacing.xl, marginBottom: 24 },
  metaText: { fontSize: FontSize.md, color: Colors.textSec },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, paddingHorizontal: Spacing.xl, marginBottom: 12 },
  chips: { paddingHorizontal: Spacing.xl, marginBottom: 20 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard, marginRight: 8,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  chipText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSec },
  chipTextActive: { color: Colors.white },
  dateRow: { paddingHorizontal: Spacing.xl, marginBottom: 20 },
  dateCard: {
    width: 60, alignItems: 'center', paddingVertical: 10,
    borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.bgCard, marginRight: 8,
  },
  dateCardActive: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  dateWeekday: { fontSize: 11, color: Colors.textMuted, marginBottom: 4 },
  dateDay: { fontSize: 18, fontWeight: FontWeight.bold, color: Colors.text },
  dateMonth: { fontSize: 10, color: Colors.textMuted, marginTop: 2 },
  dateTextActive: { color: Colors.white },
  slotsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.xl, gap: 10,
  },
  slot: {
    width: '30%', alignItems: 'center', paddingVertical: 12,
    borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
  },
  slotBooked: { opacity: 0.4 },
  slotPeak: { borderColor: Colors.warning },
  slotSelected: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  slotTime: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text, marginBottom: 4 },
  slotPrice: { fontSize: FontSize.sm, color: Colors.textSec },
  slotBookedText: { fontSize: 10, color: Colors.danger, marginTop: 2 },
  slotPeakText: { fontSize: 10, color: Colors.warning, marginTop: 2 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: Spacing.xl, backgroundColor: 'rgba(10,10,26,0.95)',
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  bookBtn: {
    backgroundColor: Colors.primary, paddingVertical: 16,
    borderRadius: Radius.md, alignItems: 'center',
  },
  bookBtnDisabled: { opacity: 0.5 },
  bookBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
});
