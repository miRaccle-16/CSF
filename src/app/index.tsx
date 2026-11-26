import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Alert,
  Share,
  Modal,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PALETTE = {
  navy: '#0A1628',
  navyElevated: '#12233D',
  gold: '#C8A232',
  goldSoft: 'rgba(200, 162, 50, 0.14)',
  surface: '#FFFFFF',
  canvas: '#F6F7F9',
  ink: '#0F172A',
  inkMuted: '#64748B',
  line: '#E5E7EB',
};

type ViewMode = 'feed' | 'chat';

interface FellowshipPost {
  id: string;
  kind: 'Announcement' | 'Fellowship Post';
  title: string;
  content: string;
  venueOrTag: string;
  createdAt: string;
  amens: number;
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

export default function CsfWorkspaceScreen() {
  const [activeMode, setActiveMode] = useState<ViewMode>('feed');
  const [refreshing, setRefreshing] = useState(false);
  const [verseBookmarked, setVerseBookmarked] = useState(false);

  // Fresh start: zero dummy user accounts or pre-populated posts/messages
  const [posts, setPosts] = useState<FellowshipPost[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [senderLabel, setSenderLabel] = useState('');
  const [draftMessage, setDraftMessage] = useState('');

  // Composer modal for creating real announcements or fellowship posts
  const [composerVisible, setComposerVisible] = useState(false);
  const [postKind, setPostKind] = useState<'Announcement' | 'Fellowship Post'>('Announcement');
  const [postTitle, setPostTitle] = useState('');
  const [postVenueOrTag, setPostVenueOrTag] = useState('');
  const [postContent, setPostContent] = useState('');

  const topInset = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 10 : 52;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  const handleCreatePost = () => {
    if (!postTitle.trim() || !postContent.trim()) {
      Alert.alert('Missing details', 'Please enter both a title and message.');
      return;
    }

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const created: FellowshipPost = {
      id: `${Date.now()}`,
      kind: postKind,
      title: postTitle.trim(),
      content: postContent.trim(),
      venueOrTag: postVenueOrTag.trim() || 'Chapel Hall',
      createdAt: nowLabel,
      amens: 0,
    };

    setPosts((prev) => [created, ...prev]);
    setPostTitle('');
    setPostVenueOrTag('');
    setPostContent('');
    setComposerVisible(false);
  };

  const handleAmen = (id: string) => {
    setPosts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, amens: item.amens + 1 } : item))
    );
  };

  const handleSendMessage = () => {
    if (!draftMessage.trim()) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entry: ChatMessage = {
      id: `${Date.now()}`,
      sender: senderLabel.trim() || 'Fellowship Member',
      text: draftMessage.trim(),
      time: nowLabel,
    };

    setMessages((prev) => [...prev, entry]);
    setDraftMessage('');
  };

  const handleShareVerse = async () => {
    try {
      await Share.share({
        message:
          '“Let us not give up meeting together, as some are in the habit of doing, but let us encourage one another.” — Hebrews 10:25 | CSF – CHAPEL STUDENTS FELLOWSHIP',
      });
    } catch {
      // Dismissed
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Clean Header Clear of Android Status Bar */}
      <View style={[styles.header, { paddingTop: topInset }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.fellowshipName}>CSF – CHAPEL STUDENTS FELLOWSHIP</Text>
            <Text style={styles.headerSubtitle}>Digital Fellowship Hub</Text>
          </View>

          <TouchableOpacity
            style={styles.composeBtn}
            onPress={() => setComposerVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={18} color={PALETTE.navy} />
            <Text style={styles.composeBtnText}>Post</Text>
          </TouchableOpacity>
        </View>

        {/* Segmented Switch: Announcements & Posts vs Fellowship Chat */}
        <View style={styles.switcher}>
          <TouchableOpacity
            style={[styles.switchTab, activeMode === 'feed' && styles.switchTabActive]}
            onPress={() => setActiveMode('feed')}
          >
            <Ionicons
              name="megaphone-outline"
              size={15}
              color={activeMode === 'feed' ? PALETTE.navy : '#CBD5E1'}
            />
            <Text style={[styles.switchLabel, activeMode === 'feed' && styles.switchLabelActive]}>
              Posts & Notices ({posts.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.switchTab, activeMode === 'chat' && styles.switchTabActive]}
            onPress={() => setActiveMode('chat')}
          >
            <Ionicons
              name="chatbubbles-outline"
              size={15}
              color={activeMode === 'chat' ? PALETTE.navy : '#CBD5E1'}
            />
            <Text style={[styles.switchLabel, activeMode === 'chat' && styles.switchLabelActive]}>
              Fellowship Chat ({messages.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {activeMode === 'feed' ? (
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.navy} />
          }
        >
          {/* Scripture Card */}
          <View style={styles.scriptureCard}>
            <View style={styles.scriptureTop}>
              <Text style={styles.scriptureTag}>DAILY SCRIPTURE</Text>
              <View style={styles.scriptureActions}>
                <TouchableOpacity onPress={() => setVerseBookmarked((v) => !v)}>
                  <Ionicons
                    name={verseBookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={18}
                    color={verseBookmarked ? PALETTE.gold : PALETTE.inkMuted}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleShareVerse}>
                  <Ionicons name="share-outline" size={18} color={PALETTE.inkMuted} />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.scriptureQuote}>
              “Let us not give up meeting together, as some are in the habit of doing, but let us encourage one another.”
            </Text>
            <Text style={styles.scriptureRef}>Hebrews 10:25</Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Announcements & Fellowship Posts</Text>
            <TouchableOpacity onPress={() => setComposerVisible(true)}>
              <Text style={styles.linkAction}>+ New entry</Text>
            </TouchableOpacity>
          </View>

          {posts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="newspaper-outline" size={32} color={PALETTE.gold} />
              <Text style={styles.emptyTitle}>No posts or announcements yet</Text>
              <Text style={styles.emptyText}>
                Start fresh by publishing the first announcement or fellowship update for members.
              </Text>
              <TouchableOpacity
                style={styles.emptyCta}
                onPress={() => setComposerVisible(true)}
              >
                <Text style={styles.emptyCtaText}>Create First Post</Text>
              </TouchableOpacity>
            </View>
          ) : (
            posts.map((item) => (
              <View key={item.id} style={styles.postCard}>
                <View style={styles.postMetaTop}>
                  <View style={styles.kindPill}>
                    <Text style={styles.kindPillText}>{item.kind.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.timeText}>{item.createdAt}</Text>
                </View>

                <Text style={styles.postTitle}>{item.title}</Text>
                <Text style={styles.postBody}>{item.content}</Text>

                <View style={styles.postFooter}>
                  <Text style={styles.venueText}>{item.venueOrTag}</Text>
                  <TouchableOpacity style={styles.amenChip} onPress={() => handleAmen(item.id)}>
                    <Ionicons name="sparkles-outline" size={14} color={PALETTE.navy} />
                    <Text style={styles.amenChipText}>Amen ({item.amens})</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={styles.chatContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.senderBar}>
            <Text style={styles.senderLabelText}>Your name:</Text>
            <TextInput
              style={styles.senderInput}
              placeholder="Enter your name (optional)"
              placeholderTextColor="#94A3B8"
              value={senderLabel}
              onChangeText={setSenderLabel}
            />
          </View>

          <FlatList
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.chatList}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Ionicons name="chatbubble-ellipses-outline" size={32} color={PALETTE.gold} />
                <Text style={styles.emptyTitle}>Fellowship Hall is quiet</Text>
                <Text style={styles.emptyText}>
                  Send the opening message to start conversations in CSF – CHAPEL STUDENTS FELLOWSHIP.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.bubble}>
                <View style={styles.bubbleHeader}>
                  <Text style={styles.bubbleSender}>{item.sender}</Text>
                  <Text style={styles.bubbleTime}>{item.time}</Text>
                </View>
                <Text style={styles.bubbleText}>{item.text}</Text>
              </View>
            )}
          />

          <View style={styles.composerBar}>
            <TextInput
              style={styles.messageInput}
              placeholder="Write a message to the fellowship..."
              placeholderTextColor="#94A3B8"
              value={draftMessage}
              onChangeText={setDraftMessage}
              multiline
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
              <Ionicons name="send" size={18} color={PALETTE.navy} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* Post & Announcement Modal */}
      <Modal visible={composerVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Publish to CSF</Text>
              <TouchableOpacity onPress={() => setComposerVisible(false)}>
                <Ionicons name="close" size={22} color={PALETTE.ink} />
              </TouchableOpacity>
            </View>

            <View style={styles.kindRow}>
              {(['Announcement', 'Fellowship Post'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.kindChoice, postKind === type && styles.kindChoiceActive]}
                  onPress={() => setPostKind(type)}
                >
                  <Text
                    style={[
                      styles.kindChoiceText,
                      postKind === type && styles.kindChoiceTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.fieldInput}
              placeholder="Title (e.g. Thursday Fellowship Service)"
              placeholderTextColor="#94A3B8"
              value={postTitle}
              onChangeText={setPostTitle}
            />

            <TextInput
              style={styles.fieldInput}
              placeholder="Venue or Category (e.g. Chapel Hall • 5:00 PM)"
              placeholderTextColor="#94A3B8"
              value={postVenueOrTag}
              onChangeText={setPostVenueOrTag}
            />

            <TextInput
              style={[styles.fieldInput, styles.textArea]}
              placeholder="Write announcement or fellowship update..."
              placeholderTextColor="#94A3B8"
              value={postContent}
              onChangeText={setPostContent}
              multiline
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreatePost}>
              <Text style={styles.submitBtnText}>Publish Entry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.canvas,
  },
  header: {
    backgroundColor: PALETTE.navy,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  fellowshipName: {
    color: PALETTE.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  headerSubtitle: {
    color: PALETTE.surface,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  composeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: PALETTE.gold,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
  },
  composeBtnText: {
    color: PALETTE.navy,
    fontWeight: '800',
    fontSize: 13,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: PALETTE.navyElevated,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  switchTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 9,
  },
  switchTabActive: {
    backgroundColor: PALETTE.surface,
  },
  switchLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  switchLabelActive: {
    color: PALETTE.navy,
  },
  body: {
    flex: 1,
  },
  feedContent: {
    padding: 18,
    paddingBottom: 32,
  },
  scriptureCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: PALETTE.line,
    borderLeftWidth: 4,
    borderLeftColor: PALETTE.gold,
  },
  scriptureTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scriptureTag: {
    color: PALETTE.navy,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  scriptureActions: {
    flexDirection: 'row',
    gap: 14,
  },
  scriptureQuote: {
    color: PALETTE.ink,
    fontSize: 14,
    lineHeight: 21,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  scriptureRef: {
    color: PALETTE.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: PALETTE.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  linkAction: {
    color: PALETTE.navy,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: PALETTE.line,
  },
  emptyTitle: {
    color: PALETTE.ink,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyText: {
    color: PALETTE.inkMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 19,
  },
  emptyCta: {
    marginTop: 14,
    backgroundColor: PALETTE.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyCtaText: {
    color: PALETTE.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  postCard: {
    backgroundColor: PALETTE.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: PALETTE.line,
  },
  postMetaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  kindPill: {
    backgroundColor: PALETTE.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  kindPillText: {
    color: PALETTE.navy,
    fontSize: 10,
    fontWeight: '800',
  },
  timeText: {
    color: PALETTE.inkMuted,
    fontSize: 11,
  },
  postTitle: {
    color: PALETTE.ink,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  postBody: {
    color: PALETTE.inkMuted,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: PALETTE.line,
    paddingTop: 10,
  },
  venueText: {
    color: PALETTE.inkMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  amenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  amenChipText: {
    color: PALETTE.navy,
    fontSize: 12,
    fontWeight: '700',
  },
  chatContainer: {
    flex: 1,
  },
  senderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PALETTE.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.line,
    gap: 8,
  },
  senderLabelText: {
    color: PALETTE.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  senderInput: {
    flex: 1,
    fontSize: 13,
    color: PALETTE.ink,
    paddingVertical: 4,
  },
  chatList: {
    padding: 16,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  bubble: {
    backgroundColor: PALETTE.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: PALETTE.line,
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  bubbleSender: {
    color: PALETTE.navy,
    fontSize: 12,
    fontWeight: '800',
  },
  bubbleTime: {
    color: PALETTE.inkMuted,
    fontSize: 10,
  },
  bubbleText: {
    color: PALETTE.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: PALETTE.surface,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: PALETTE.line,
    gap: 10,
  },
  messageInput: {
    flex: 1,
    backgroundColor: PALETTE.canvas,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: PALETTE.ink,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: PALETTE.line,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: PALETTE.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 40, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: PALETTE.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    color: PALETTE.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  kindRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kindChoice: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: PALETTE.line,
    alignItems: 'center',
  },
  kindChoiceActive: {
    backgroundColor: PALETTE.navy,
    borderColor: PALETTE.navy,
  },
  kindChoiceText: {
    color: PALETTE.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  kindChoiceTextActive: {
    color: PALETTE.surface,
  },
  fieldInput: {
    backgroundColor: PALETTE.canvas,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: PALETTE.ink,
    borderWidth: 1,
    borderColor: PALETTE.line,
  },
  textArea: {
    height: 96,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: PALETTE.gold,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: {
    color: PALETTE.navy,
    fontSize: 14,
    fontWeight: '800',
  },
});
