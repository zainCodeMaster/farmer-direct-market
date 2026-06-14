/* ============================================
   CHAT MODULE - PFDM
   ============================================ */

const Chat = {
  conversations: [],
  activeChat: null,

  init() {
    this.load();
  },

  load() {
    const userId = Auth.currentUser?.id;
    if (!userId) { this.conversations = []; return; }

    const messages = LocalDB.getAll('messages');
    // Group messages by conversation partner
    const convMap = {};
    messages.forEach(m => {
      const partnerId = m.from_id === userId ? m.to_id : m.from_id;
      const partnerName = m.from_id === userId ? m.to_name : m.from_name;
      if (partnerId === userId) return;
      if (!convMap[partnerId]) {
        convMap[partnerId] = { partnerId, partnerName, messages: [], unread: 0 };
      }
      convMap[partnerId].messages.push(m);
      if (!m.read && m.to_id === userId) convMap[partnerId].unread++;
    });

    this.conversations = Object.values(convMap).sort((a, b) => {
      const aLast = a.messages[a.messages.length - 1]?.created_at || '';
      const bLast = b.messages[b.messages.length - 1]?.created_at || '';
      return new Date(bLast) - new Date(aLast);
    });
  },

  getUnreadCount() {
    return this.conversations.reduce((sum, c) => sum + c.unread, 0);
  },

  renderWidget() {
    const widget = document.getElementById('chatWidget');
    const body = document.getElementById('chatWidgetBody');
    const unread = document.getElementById('chatUnread');

    if (!Auth.isLoggedIn() || !widget) {
      if (widget) widget.style.display = 'none';
      return;
    }

    widget.style.display = 'block';
    const count = this.getUnreadCount();
    if (unread) {
      unread.textContent = count;
      unread.style.display = count > 0 ? 'inline' : 'none';
    }

    if (!body) return;

    body.innerHTML = this.conversations.map(c => {
      const lastMsg = c.messages[c.messages.length - 1];
      return `
        <div class="chat-list-item" onclick="Chat.openConversation('${c.partnerId}')">
          <div class="chat-list-avatar">${Utils.initials(c.partnerName)}</div>
          <div class="chat-list-info">
            <h4>${c.partnerName}</h4>
            <p>${lastMsg ? Utils.truncate(lastMsg.content, 40) : ''}</p>
          </div>
          <span class="chat-list-time">${lastMsg ? Utils.timeAgo(lastMsg.created_at) : ''}</span>
        </div>
      `;
    }).join('') || '<div class="empty-state"><p>No conversations yet</p></div>';
  },

  renderPage(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const convListHTML = this.conversations.map(c => {
      const lastMsg = c.messages[c.messages.length - 1];
      return `
        <div class="chat-list-item ${this.activeChat === c.partnerId ? 'active' : ''}" onclick="Chat.openConversation('${c.partnerId}')">
          <div class="chat-list-avatar">${Utils.initials(c.partnerName)}</div>
          <div class="chat-list-info">
            <h4>${c.partnerName}</h4>
            <p>${lastMsg ? Utils.truncate(lastMsg.content, 40) : ''}</p>
          </div>
          <div style="text-align:right">
            <span class="chat-list-time">${lastMsg ? Utils.timeAgo(lastMsg.created_at) : ''}</span>
            ${c.unread > 0 ? `<span class="notif-badge" style="position:static;margin-top:4px">${c.unread}</span>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const messagesHTML = this.activeChat
      ? this.getConversationMessages(this.activeChat)
      : '<div class="empty-state"><h3>Select a conversation</h3><p>Choose a chat from the left to start messaging</p></div>';

    container.innerHTML = `
      <div class="chat-container">
        <div class="chat-list">${convListHTML || '<div class="empty-state" style="padding:40px"><p>No conversations</p></div>'}</div>
        <div class="chat-main">
          ${this.activeChat ? `
            <div style="padding:14px 16px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;gap:12px">
              <button class="btn btn-ghost btn-sm" onclick="Chat.activeChat=null;Chat.renderPage('${containerId}')" style="display:none" id="chatBackBtn">&#8592;</button>
              <div class="chat-list-avatar">${Utils.initials(this.getPartnerName(this.activeChat))}</div>
              <div><strong style="font-size:0.9rem">${this.getPartnerName(this.activeChat)}</strong><br><span class="text-xs" style="color:var(--text-tertiary)">Online</span></div>
            </div>
          ` : ''}
          <div class="chat-messages" id="chatMessagesArea">${messagesHTML}</div>
          ${this.activeChat ? `
            <div class="chat-input-area">
              <input type="text" id="chatInput" placeholder="Type a message..." onkeyup="if(event.key==='Enter')Chat.sendMessage()">
              <button class="btn-icon" style="background:var(--primary-600);color:white;border-radius:var(--radius-full)" onclick="Chat.sendMessage()">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Scroll to bottom
    const msgArea = document.getElementById('chatMessagesArea');
    if (msgArea) msgArea.scrollTop = msgArea.scrollHeight;
  },

  getConversationMessages(partnerId) {
    const userId = Auth.currentUser?.id;
    const conv = this.conversations.find(c => c.partnerId === partnerId);
    if (!conv) return '';

    return conv.messages.map(m => {
      const isSent = m.from_id === userId;
      return `
        <div class="chat-msg ${isSent ? 'sent' : ''}">
          <div class="chat-msg-avatar">${Utils.initials(isSent ? Auth.currentUser.name : conv.partnerName)}</div>
          <div>
            <div class="chat-msg-bubble">${m.content}</div>
            <div class="chat-msg-time">${Utils.timeAgo(m.created_at)}</div>
          </div>
        </div>
      `;
    }).join('');
  },

  getPartnerName(partnerId) {
    const conv = this.conversations.find(c => c.partnerId === partnerId);
    return conv?.partnerName || 'Unknown';
  },

  openConversation(partnerId) {
    this.activeChat = partnerId;
    // Mark messages as read
    const messages = LocalDB.getAll('messages');
    messages.forEach(m => {
      if (m.from_id === partnerId && m.to_id === Auth.currentUser?.id && !m.read) {
        LocalDB.updateItem('messages', m.id, { read: true });
      }
    });
    this.load();
    this.renderWidget();
    // Re-render if on messages page
    const msgContainer = document.getElementById('messagesContainer');
    if (msgContainer) this.renderPage('messagesContainer');
  },

  sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input || !input.value.trim() || !this.activeChat) return;

    const msg = {
      from_id: Auth.currentUser.id,
      to_id: this.activeChat,
      from_name: Auth.currentUser.name,
      to_name: this.getPartnerName(this.activeChat),
      content: input.value.trim(),
      read: false,
    };

    LocalDB.addItem('messages', msg);
    input.value = '';
    this.load();

    const msgContainer = document.getElementById('messagesContainer');
    if (msgContainer) this.renderPage('messagesContainer');
    this.renderWidget();
  },

  startConversation(partnerId, partnerName) {
    // Create initial conversation if needed
    const existing = this.conversations.find(c => c.partnerId === partnerId);
    if (!existing) {
      this.conversations.push({ partnerId, partnerName, messages: [], unread: 0 });
    }
    this.activeChat = partnerId;
    Router.navigate('/dashboard/messages');
  }
};

window.Chat = Chat;
window.toggleChatWidget = () => {
  const widget = document.getElementById('chatWidget');
  if (widget) {
    const isOpen = widget.style.height !== '40px';
    widget.style.height = isOpen ? '40px' : '400px';
  }
};
