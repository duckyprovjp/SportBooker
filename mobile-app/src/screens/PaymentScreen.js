import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api, formatVND } from '../api';

export default function PaymentScreen({ route, navigation }) {
  const { facility, pitch, date, slots } = route.params;
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [showSimulation, setShowSimulation] = useState(false);
  const [loading, setLoading] = useState(false);

  const startTime = slots[0];
  const lastHour = parseInt(slots[slots.length - 1].split(':')[0]);
  const endTime = `${(lastHour + 1).toString().padStart(2, '0')}:00`;

  // Calculate total
  let total = 0;
  slots.forEach(s => {
    const h = parseInt(s.split(':')[0]);
    const peakStart = parseInt(pitch.peak_start_time?.split(':')[0] || '17');
    const peakEnd = parseInt(pitch.peak_end_time?.split(':')[0] || '20');
    if (h >= peakStart && h < peakEnd && pitch.peak_price_per_hour) {
      total += pitch.peak_price_per_hour;
    } else {
      total += pitch.price_per_hour;
    }
  });
  const deposit = Math.round(total * 0.3);

  const methods = [
    { key: 'CASH', emoji: '💵', label: 'Tiền mặt' },
    { key: 'VNPAY', emoji: '🏦', label: 'VNPay' },
    { key: 'MOMO', emoji: '📱', label: 'MoMo' },
  ];

  const processPayment = () => {
    if (paymentMethod !== 'CASH') {
      setShowSimulation(true);
      return;
    }
    createBooking();
  };

  const createBooking = async () => {
    setLoading(true);
    try {
      await api.post('/bookings', {
        pitch_id: pitch._id,
        booking_date: date,
        start_time: startTime,
        end_time: endTime,
        payment_method: paymentMethod,
      });
      Alert.alert('🎉 Thành công', 'Đặt sân thành công!', [
        { text: 'OK', onPress: () => navigation.popToTop() },
      ]);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Booking Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>📋 Thông tin đặt sân</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sân:</Text>
            <Text style={styles.summaryValue}>{pitch.pitch_name}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Ngày:</Text>
            <Text style={styles.summaryValue}>{date}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Giờ:</Text>
            <Text style={styles.summaryValue}>{startTime} - {endTime}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tổng tiền:</Text>
            <Text style={[styles.summaryValue, { color: Colors.accent }]}>{formatVND(total)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.depositRow]}>
            <Text style={styles.summaryLabel}>Tiền cọc (30%):</Text>
            <Text style={[styles.summaryValue, { color: Colors.warning }]}>{formatVND(deposit)}</Text>
          </View>
        </View>

        {/* Payment Methods */}
        {!showSimulation && (
          <>
            <Text style={styles.sectionTitle}>💳 Phương thức thanh toán</Text>
            <View style={styles.methodRow}>
              {methods.map(m => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.methodCard, paymentMethod === m.key && styles.methodCardActive]}
                  onPress={() => setPaymentMethod(m.key)}
                >
                  <Text style={styles.methodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.methodLabel, paymentMethod === m.key && styles.methodLabelActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* Payment Simulation */}
        {showSimulation && (
          <View style={styles.simulationCard}>
            <Text style={{ fontSize: 48, textAlign: 'center', marginBottom: 16 }}>📱</Text>
            <Text style={styles.simTitle}>
              {paymentMethod === 'VNPAY' ? '🏦 Thanh toán VNPay' : '📱 Thanh toán MoMo'}
            </Text>
            <Text style={styles.simSub}>Mô phỏng thanh toán sandbox</Text>
            <View style={styles.qrBox}>
              <View style={styles.qrPlaceholder}>
                <Text style={{ fontSize: 12, color: '#333' }}>QR Code{'\n'}Sandbox</Text>
              </View>
            </View>
            <TouchableOpacity onPress={createBooking} disabled={loading} activeOpacity={0.8}>
              <LinearGradient
                colors={[Colors.success, '#00a381']}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmBtnText}>
                  {loading ? 'Đang xử lý...' : '✅ Xác nhận thanh toán'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Bottom Pay Button */}
      {!showSimulation && (
        <View style={styles.bottomBar}>
          <TouchableOpacity onPress={processPayment} disabled={loading} activeOpacity={0.8}>
            <LinearGradient
              colors={[Colors.primary, Colors.primaryDark]}
              style={styles.payBtn}
            >
              <Text style={styles.payBtnText}>
                {loading ? 'Đang xử lý...' : `Thanh toán ${formatVND(deposit)}`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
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
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  scrollContent: { padding: Spacing.xl, paddingBottom: 120 },
  summaryCard: {
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: 20, marginBottom: 24,
  },
  summaryTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 16 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8,
  },
  summaryLabel: { fontSize: FontSize.base, color: Colors.textSec },
  summaryValue: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text },
  depositRow: {
    borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: Colors.border, paddingTop: 8, marginTop: 4,
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 12 },
  methodRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  methodCard: {
    flex: 1, alignItems: 'center', paddingVertical: 16,
    borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
  },
  methodCardActive: { borderColor: Colors.primary, backgroundColor: 'rgba(108,92,231,0.1)' },
  methodEmoji: { fontSize: 28, marginBottom: 6 },
  methodLabel: { fontSize: FontSize.md, color: Colors.textSec, fontWeight: FontWeight.medium },
  methodLabelActive: { color: Colors.primaryLight },
  simulationCard: {
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: 24, alignItems: 'center',
  },
  simTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text, marginBottom: 8 },
  simSub: { fontSize: FontSize.md, color: Colors.textMuted, marginBottom: 16 },
  qrBox: {
    backgroundColor: '#fff', padding: 20, borderRadius: Radius.sm, marginBottom: 20,
  },
  qrPlaceholder: {
    width: 150, height: 150, backgroundColor: '#f0f0f0',
    alignItems: 'center', justifyContent: 'center',
  },
  confirmBtn: { paddingVertical: 16, paddingHorizontal: 32, borderRadius: Radius.md, width: '100%', alignItems: 'center' },
  confirmBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: Spacing.xl, backgroundColor: 'rgba(10,10,26,0.95)',
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  payBtn: { paddingVertical: 16, borderRadius: Radius.md, alignItems: 'center' },
  payBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
});
