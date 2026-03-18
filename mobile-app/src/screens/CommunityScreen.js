import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius, FontSize, FontWeight } from '../theme';
import { api, formatDate } from '../api';

export default function CommunityScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');

  const loadPosts = async () => {
    try {
      const data = await api.get('/match-requests');
      setPosts(data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [])
  );

  useEffect(() => {
    setFiltered(typeFilter ? posts.filter(p => p.type === typeFilter) : posts);
  }, [typeFilter, posts]);

  const closePost = async (id) => {
    try {
      await api.put(`/match-requests/${id}`, { status: 'CLOSED' });
      loadPosts();
    } catch (err) {
      console.log(err.message);
    }
  };

  const chips = [
    { label: 'Tất cả', value: '' },
    { label: '⚔️ Tìm đối', value: 'FIND_OPPONENT' },
    { label: '🤝 Tìm đồng đội', value: 'FIND_TEAMMATE' },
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
        <Text style={styles.headerLogo}>🤝 Ghép kèo</Text>
        <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('CreatePost')}>
          <Text style={{ fontSize: 18 }}>➕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadPosts(); }} tintColor={Colors.primary} />}
      >
        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {chips.map(chip => (
            <TouchableOpacity
              key={chip.value}
              style={[styles.chip, typeFilter === chip.value && styles.chipActive]}
              onPress={() => setTypeFilter(chip.value)}
            >
              <Text style={[styles.chipText, typeFilter === chip.value && styles.chipTextActive]}>
                {chip.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Posts */}
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🤝</Text>
            <Text style={styles.emptyText}>Chưa có bài đăng ghép kèo</Text>
          </View>
        ) : (
          filtered.map(post => (
            <View key={post._id} style={styles.postCard}>
              {/* Author */}
              <View style={styles.postHeader}>
                <View style={styles.postAvatar}>
                  <Text style={styles.postAvatarText}>
                    {post.user_id?.full_name?.charAt(0) || '?'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.postAuthor}>{post.user_id?.full_name || 'Ẩn danh'}</Text>
                  <Text style={styles.postTime}>{formatDate(post.createdAt)} • {post.play_time}</Text>
                </View>
              </View>

              {/* Body */}
              <Text style={styles.postBody}>{post.message}</Text>

              {/* Tags */}
              <View style={styles.postTags}>
                <View style={[styles.tag, post.type === 'FIND_OPPONENT' ? styles.tagOpponent : styles.tagTeammate]}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: post.type === 'FIND_OPPONENT' ? Colors.danger : Colors.success }}>
                    {post.type === 'FIND_OPPONENT' ? '⚔️ Tìm đối' : '🤝 Tìm đồng đội'}
                  </Text>
                </View>
                <View style={[styles.badge, post.sport_type === 'FOOTBALL' ? styles.badgeFootball : styles.badgeBadminton]}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: post.sport_type === 'FOOTBALL' ? Colors.accent : Colors.info }}>
                    {post.sport_type === 'FOOTBALL' ? '⚽ Bóng đá' : '🏸 Cầu lông'}
                  </Text>
                </View>
                {post.slots_needed > 1 && (
                  <View style={styles.slotBadge}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: Colors.warning }}>
                      Cần {post.slots_needed} người
                    </Text>
                  </View>
                )}
              </View>

              {/* Meta */}
              <Text style={styles.postMeta}>
                📍 {post.facility_id?.name || ''} • 📅 {formatDate(post.play_date)} • 🕐 {post.play_time}
              </Text>

              {/* Actions */}
              <View style={styles.postActions}>
                {post.user_id?._id !== api.user?._id ? (
                  <TouchableOpacity
                    style={styles.msgBtn}
                    onPress={() => navigation.getParent()?.navigate('Chat', {
                      screen: 'ChatWindow',
                      params: { userId: post.user_id?._id, userName: post.user_id?.full_name },
                    })}
                  >
                    <Text style={styles.msgBtnText}>💬 Nhắn tin</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={styles.closeBtn} onPress={() => closePost(post._id)}>
                    <Text style={styles.closeBtnText}>🔒 Đóng</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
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
  chips: { marginBottom: 16 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgCard, marginRight: 8,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: 'transparent' },
  chipText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textSec },
  chipTextActive: { color: Colors.white },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { color: Colors.textMuted },
  postCard: {
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: 16, marginBottom: 12,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  postAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  postAvatarText: { fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white },
  postAuthor: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text },
  postTime: { fontSize: 12, color: Colors.textMuted },
  postBody: { fontSize: FontSize.base, lineHeight: 22, color: Colors.text, marginBottom: 12 },
  postTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  tagOpponent: { backgroundColor: 'rgba(225,112,85,0.15)' },
  tagTeammate: { backgroundColor: 'rgba(0,184,148,0.15)' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeFootball: { backgroundColor: 'rgba(0,206,201,0.15)' },
  badgeBadminton: { backgroundColor: 'rgba(116,185,255,0.15)' },
  slotBadge: { backgroundColor: 'rgba(253,203,110,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  postMeta: { fontSize: FontSize.md, color: Colors.textSec, marginBottom: 12 },
  postActions: { flexDirection: 'row', gap: 10 },
  msgBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.sm,
  },
  msgBtnText: { color: Colors.white, fontSize: 12, fontWeight: FontWeight.semibold },
  closeBtn: {
    borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.sm,
  },
  closeBtnText: { color: Colors.textSec, fontSize: 12, fontWeight: FontWeight.semibold },
});
