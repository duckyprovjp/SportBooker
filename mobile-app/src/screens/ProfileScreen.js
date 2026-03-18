import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, Image,
  StyleSheet, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api, formatVND, formatDate, getStatusInfo } from '../api';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProfile = async () => {
    try {
      const [userData, bookingData] = await Promise.all([
        api.get('/auth/me'),
        api.get('/bookings/my'),
      ]);
      setUser(userData);
      setBookings(bookingData);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await api.clearAuth();
          // Navigate to login - we need to trigger the auth state change
          // This will be handled by reading from the parent
          navigation.getParent()?.getParent()?.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const completedCount = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'PAID').length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerLogo}>👤 Hồ sơ</Text>
        <TouchableOpacity style={styles.headerBtn} onPress={handleLogout}>
          <Text style={{ fontSize: 18 }}>🚪</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadProfile(); }} tintColor={Colors.primary} />}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>
              {user?.full_name?.charAt(0) || '?'}
            </Text>
          </View>
          <Text style={styles.profileName}>{user?.full_name}</Text>
          <Text style={styles.profileEmail}>
            {user?.email} {user?.phone ? `• ${user.phone}` : ''}
          </Text>
          <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{completedCount}</Text>
              <Text style={styles.statLabel}>Lần đặt sân</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{bookings.length}</Text>
              <Text style={styles.statLabel}>Tổng đơn</Text>
            </View>
          </View>
        </View>

        {/* Booking History */}
        <Text style={styles.sectionTitle}>📋 Lịch sử đặt sân</Text>

        {bookings.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Chưa có lịch sử đặt sân</Text>
          </View>
        ) : (
          bookings.map(booking => {
            const status = getStatusInfo(booking.status);
            return (
              <View key={booking._id} style={styles.bookingCard}>
                <View style={styles.bookingHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bookingFacility}>{booking.facility_id?.name || 'N/A'}</Text>
                    <Text style={styles.bookingPitch}>{booking.pitch_id?.pitch_name || ''}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>

                <View style={styles.bookingDetail}>
                  <Text style={styles.detailIcon}>📅</Text>
                  <Text style={styles.detailText}>{formatDate(booking.booking_date)}</Text>
                </View>
                <View style={styles.bookingDetail}>
                  <Text style={styles.detailIcon}>🕐</Text>
                  <Text style={styles.detailText}>{booking.start_time} - {booking.end_time}</Text>
                </View>
                <View style={styles.bookingDetail}>
                  <Text style={styles.detailIcon}>💰</Text>
                  <Text style={[styles.detailText, { color: Colors.accent, fontWeight: '600' }]}>
                    {formatVND(booking.total_price)}
                  </Text>
                </View>
                <View style={styles.bookingDetail}>
                  <Text style={styles.detailIcon}>💳</Text>
                  <Text style={styles.detailText}>
                    {booking.payment_method === 'CASH' ? '💵 Tiền mặt' :
                     booking.payment_method === 'VNPAY' ? '🏦 VNPay' : '📱 MoMo'}
                  </Text>
                </View>

                {booking.qr_code ? (
                  <View style={styles.qrSection}>
                    <Text style={styles.qrLabel}>Mã QR đặt sân</Text>
                    <Image source={{ uri: booking.qr_code }} style={styles.qrImage} />
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingTop: 50, paddingBottom: 16,
    backgroundColor: 'rgba(10,10,26,0.85)', borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerLogo: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.primaryLight },
  headerBtn: {
    width: 40, height: 40, borderRadius: 20,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
    alignItems: 'center', justifyContent: 'center',
  },
  scrollContent: { padding: Spacing.xl, paddingBottom: 100 },
  profileHeader: { alignItems: 'center', paddingVertical: 30 },
  profileAvatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 8,
  },
  profileAvatarText: { fontSize: 32, fontWeight: FontWeight.extrabold, color: Colors.white },
  profileName: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 4 },
  profileEmail: { fontSize: FontSize.base, color: Colors.textSec },
  profileStats: { flexDirection: 'row', gap: 32, marginTop: 20 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: FontSize.title, fontWeight: FontWeight.extrabold, color: Colors.primaryLight },
  statLabel: { fontSize: 12, color: Colors.textMuted },
  sectionTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 16, marginTop: 8 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: Colors.textMuted },
  bookingCard: {
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: 16, marginBottom: 12,
  },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  bookingFacility: { fontSize: 15, fontWeight: FontWeight.semibold, color: Colors.text },
  bookingPitch: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: FontWeight.semibold },
  bookingDetail: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  detailIcon: { fontSize: 13 },
  detailText: { fontSize: FontSize.md, color: Colors.textSec },
  qrSection: {
    alignItems: 'center', marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: Colors.border,
  },
  qrLabel: { fontSize: 12, color: Colors.textMuted, marginBottom: 8 },
  qrImage: { width: 120, height: 120, borderRadius: 8 },
});
