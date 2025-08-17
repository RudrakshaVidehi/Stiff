// Initialize data structures for anonymous posts, voting, commenting
let posts = JSON.parse(localStorage.getItem('anonPosts')) || {};
let postIdCounter = parseInt(localStorage.getItem('postIdCounter')) || 1;

// Supported topics configuration (with Manipal)
const topicConfig = {
    fitness: { name: 'Fitness' },
    art: { name: 'Art' },
    coding: { name: 'Coding' },
    relationships: { name: 'Relationships' },
    manipal: { name: 'Manipal' }
};

// Save to localStorage
function saveData() {
    localStorage.setItem('anonPosts', JSON.stringify(posts));
    localStorage.setItem('postIdCounter', postIdCounter.toString());
}

// Get current topic (from query string)
function getCurrentTopic() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('topic');
}

function updateTopicCounts() {
    Object.keys(topicConfig).forEach(topic => {
        const count = posts[topic] ? posts[topic].length : 0;
        const countElement = document.getElementById(`${topic}-count`);
        if (countElement) {
            countElement.textContent = `${count} active discussion${count !== 1 ? 's' : ''}`;
        }
    });
}

// Homepage init
function initHomepage() {
    updateTopicCounts();
}

// Topic page init
function initTopicPage() {
    const topic = getCurrentTopic();
    if (!topicConfig[topic]) {
        window.location.href = 'index.html';
        return;
    }
    const topicHeader = document.getElementById('current-topic');
    if (topicHeader) {
        topicHeader.textContent = topicConfig[topic].name;
    }
    const postContent = document.getElementById('post-content');
    const charCount = document.getElementById('char-count');
    if (postContent && charCount) {
        postContent.addEventListener('input', () => {
            const count = postContent.value.length;
            charCount.textContent = `${count}`;
            charCount.style.color = count > 450 ? '#ff6b6b' : '#4a90e2';
        });
    }
    const submitBtn = document.getElementById('submit-post');
    if (submitBtn) {
        submitBtn.addEventListener('click', submitPost);
    }
    loadPosts();
    setupCommentModal();
}

// Submit a new post
function submitPost() {
    const topic = getCurrentTopic();
    const content = document.getElementById('post-content').value.trim();
    if (!content) return alert('Please write something!');
    if (!posts[topic]) posts[topic] = [];
    posts[topic].unshift({
        id: postIdCounter++,
        content: content,
        timestamp: new Date().toISOString(),
        relates: 0,
        comments: []
    });
    saveData();
    document.getElementById('post-content').value = '';
    document.getElementById('char-count').textContent = '0/500';
    loadPosts();
}
function timeAgo(timestamp) {
    const now = new Date();
    const postTime = new Date(timestamp);
    const minutes = Math.floor((now - postTime)/(60*1000));
    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes/60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours/24);
    return `${days}d ago`;
}

// Display posts and comments for topic
function loadPosts() {
    const topic = getCurrentTopic();
    const container = document.getElementById('posts-container');
    const topicPosts = posts[topic] || [];
    if (!container) return;
    if (topicPosts.length === 0) {
        container.innerHTML = '<div style="text-align:center;color:#888;padding:2rem;">No posts yet. Be the first to share!</div>';
        return;
    }
    container.innerHTML = topicPosts.map(post => `
        <div class="post">
            <div class="post-header">Anonymous • ${timeAgo(post.timestamp)}</div>
            <div class="post-content">${post.content}</div>
            <div class="post-actions">
                <button class="relate-btn" onclick="relateToPost('${topic}', ${post.id})">I relate (${post.relates})</button>
                <button class="comment-btn" onclick="openCommentModal(${post.id})">Comment (${post.comments.length})</button>
            </div>
            ${post.comments.length > 0 ? `
                <div class="comments-section">
                    ${post.comments.map(comment => `<div class="comment">Anonymous: ${comment}</div>`).join('')}
                </div>
            `:``}
        </div>
    `).join('');
}

// Upvoting (I relate)
function relateToPost(topic, postId) {
    const post = posts[topic].find(p => p.id === postId);
    if (post) {
        post.relates++;
        saveData();
        loadPosts();
    }
}

// Modal system for comments
function setupCommentModal() {
    const modal = document.getElementById('comment-modal');
    const span = document.getElementsByClassName('close')[0];
    const commentInput = document.getElementById('comment-input');
    const commentCharCount = document.getElementById('comment-char-count');
    if (commentInput && commentCharCount) {
        commentInput.addEventListener('input', () => {
            const count = commentInput.value.length;
            commentCharCount.textContent = `${count}/200`;
            commentCharCount.style.color = count > 180 ? '#ff6b6b' : '#4a90e2';
        });
    }
    if (span) span.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => { if (event.target === modal) modal.style.display = 'none'; }
}
let currentCommentPostId = null;
function openCommentModal(postId) {
    currentCommentPostId = postId;
    document.getElementById('comment-modal').style.display = 'block';
    document.getElementById('submit-comment').onclick = submitComment;
}
function submitComment() {
    const topic = getCurrentTopic();
    const comment = document.getElementById('comment-input').value.trim();
    if (!comment) return alert('Please write a comment.');
    const post = posts[topic].find(p => p.id === currentCommentPostId);
    if (post) {
        post.comments.push(comment);
        saveData();
        loadPosts();
        document.getElementById('comment-modal').style.display = 'none';
        document.getElementById('comment-input').value = '';
        document.getElementById('comment-char-count').textContent = '0/200';
    }
}

// Page routing
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('topic.html')) {
        initTopicPage();
    } else {
        initHomepage();
    }
});
