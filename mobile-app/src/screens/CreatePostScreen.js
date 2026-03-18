import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api } from '../api';

export default function CreatePostScreen({ navigation }) {
  const [type, setType] = useState('FIND_OPPONENT');
  const [sportType, setSportType] = useState('FOOTBALL');
  const [facilityId, setFacilityId] = useState('');
  const [playDate, setPlayDate] = useState(new Date().toISOString().split('T')[0]);
  const [playTime, setPlayTime] = useState('');
  const [slotsNeeded, setSlotsNeeded] = useState('1');
  const [message, setMessage] = useState('');
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFacilities();
  }, []);

  const loadFacilities = async () => {
    try {
      const data = await api.get('/facilities');
      setFacilities(data);
    } catch (err) {
      console.log(err.message);
    }
  };

  const handleSubmit = async () => {
    if (!facilityId || !playDate || !playTime) {
      return Alert.alert('Lỗi', 'Vui lòng nhập đủ thông tin');
    }
    setLoading(true);
    try {
      await api.post('/match-requests', {
        type,
        sport_type: sportType,
        facility_id: facilityId,
        play_date: playDate,
        play_time: playTime,
        slots_needed: Number(slotsNeeded),
        message,
      });
      Alert.alert('🎉 Thành công', 'Đăng bài thành công!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  const typeOptions = [
    { key: 'FIND_OPPONENT', label: '⚔️ Tìm đối thủ' },
    { key: 'FIND_TEAMMATE', label: '🤝 Tìm đồng đội' },
  ];

  const sportOptions = [
    { key: 'FOOTBALL', label: '⚽ Bóng đá' },
    { key: 'BADMINTON', label: '🏸 Cầu lông' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tạo bài đăng</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Type */}
        <Text style={styles.label}>Loại</Text>
        <View style={styles.optionRow}>
          {typeOptions.map(opt => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.optionBtn, type === opt.key && styles.optionBtnActive]}
              onPress={() => setType(opt.key)}
            >
              <Text style={[styles.optionText, type === opt.key && styles.optionTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sport */}
        <Text style={styles.label}>Môn thể thao</Text>
        <View style={styles.optionRow}>
          {sportOptions.map(opt => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.optionBtn, sportType === opt.key && styles.optionBtnActive]}
              onPress={() => setSportType(opt.key)}
            >
              <Text style={[styles.optionText, sportType === opt.key && styles.optionTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Facility */}
        <Text style={styles.label}>Sân</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {facilities.map(f => (
            <TouchableOpacity
              key={f._id}
              style={[styles.facilityChip, facilityId === f._id && styles.facilityChipActive]}
              onPress={() => setFacilityId(f._id)}
            >
              <Text style={[styles.facilityChipText, facilityId === f._id && { color: Colors.white }]}>
                {f.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Date */}
        <Text style={styles.label}>Ngày chơi</Text>
        <TextInput
          style={styles.input}
          value={playDate}
          onChangeText={setPlayDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={Colors.textMuted}
        />

        {/* Time */}
        <Text style={styles.label}>Giờ chơi</Text>
        <TextInput
          style={styles.input}
          value={playTime}
          onChangeText={setPlayTime}
          placeholder="19:00"
          placeholderTextColor={Colors.textMuted}
        />

        {/* Slots */}
        <Text style={styles.label}>Số slot cần</Text>
        <TextInput
          style={styles.input}
          value={slotsNeeded}
          onChangeText={setSlotsNeeded}
          keyboardType="numeric"
          placeholderTextColor={Colors.textMuted}
        />

        {/* Message */}
        <Text style={styles.label}>Mô tả</Text>
        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          value={message}
          onChangeText={setMessage}
          multiline
          placeholder="Mô tả chi tiết yêu cầu của bạn..."
          placeholderTextColor={Colors.textMuted}
        />

        <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            style={styles.submitBtn}
          >
            <Text style={styles.submitBtnText}>
              {loading ? 'Đang xử lý...' : '📝 Đăng bài'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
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
  scrollContent: { padding: Spacing.xl, paddingBottom: 100 },
  label: {
    fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSec,
    marginBottom: 6, marginTop: 12,
  },
  input: {
    backgroundColor: Colors.bgInput, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.sm, paddingHorizontal: 16, paddingVertical: 12,
    color: Colors.text, fontSize: FontSize.base, marginBottom: 4,
  },
  optionRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  optionBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center',
    borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard,
  },
  optionBtnActive: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  optionText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSec },
  optionTextActive: { color: Colors.white },
  facilityChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard, marginRight: 8,
  },
  facilityChipActive: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  facilityChipText: { fontSize: FontSize.md, color: Colors.textSec },
  submitBtn: { paddingVertical: 16, borderRadius: Radius.md, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
});
