/**
 * 详情弹窗系统 - 三个栏目共用
 */

// 全局数据存储（从各模块获取）
let _trendsData = [];
let _newsData = [];
let _storiesData = [];

/**
 * 初始化详情弹窗系统
 */
function initDetailPanel() {
    const overlay = document.getElementById('detail-overlay');
    const panel = document.getElementById('detail-panel');
    const closeBtn = document.getElementById('detail-close');

    if (!overlay || !panel || !closeBtn) return;

    // 关闭按钮
    closeBtn.addEventListener('click', closeDetailPanel);

    // 点击遮罩关闭
    overlay.addEventListener('click', closeDetailPanel);

    // ESC键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
            closeDetailPanel();
        }
    });
}

/**
 * 打开详情弹窗
 */
function openDetailPanel(title, htmlContent) {
    const overlay = document.getElementById('detail-overlay');
    const panel = document.getElementById('detail-panel');
    const titleEl = document.getElementById('detail-title');
    const bodyEl = document.getElementById('detail-body');

    if (!overlay || !panel || !titleEl || !bodyEl) return;

    titleEl.textContent = title;
    bodyEl.innerHTML = htmlContent;

    overlay.classList.add('open');
    panel.classList.add('open');
    document.body.style.overflow = 'hidden';
}

/**
 * 关闭详情弹窗
 */
function closeDetailPanel() {
    const overlay = document.getElementById('detail-overlay');
    const panel = document.getElementById('detail-panel');

    if (!overlay || !panel) return;

    overlay.classList.remove('open');
    panel.classList.remove('open');
    document.body.style.overflow = '';
}

/**
 * 设置热搜数据
 */
function setTrendsData(data) {
    _trendsData = data || [];
}

/**
 * 设置新闻数据
 */
function setNewsData(data) {
    _newsData = data || [];
}

/**
 * 设置故事数据
 */
function setStoriesData(data) {
    _storiesData = data || [];
}

/**
 * 打开热搜详情
 */
function openTrendDetail(id) {
    const item = _trendsData.find(t => t.id === id);
    if (!item) return;

    const analysis = item.analysis || {};
    const suggestions = analysis.suggestions || [];
    const policies = analysis.policies || '';
    const trend = analysis.trend || '→';

    let suggestionsHtml = '';
    if (suggestions.length > 0) {
        suggestionsHtml = `
            <div class="detail-section">
                <h4>💡 专业建议</h4>
                <ul>
                    ${suggestions.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    const html = `
        <div class="detail-meta">
            <span class="detail-tag">${getCategoryName(item.category)}</span>
            <span class="detail-date">${item.date}</span>
            <span class="detail-tag" style="background: rgba(245,158,11,0.1); color: #d97706;">热度: ${item.popularity}/100</span>
            ${item.hot ? '<span class="detail-tag" style="background: rgba(239,68,68,0.1); color: #dc2626;">🔥 热门</span>' : ''}
        </div>
        <div class="detail-desc">${escapeHtml(item.description || '')}</div>
        ${policies ? `
        <div class="detail-section">
            <h4>📋 政策背景</h4>
            <p>${escapeHtml(policies)}</p>
        </div>
        ` : ''}
        ${suggestionsHtml}
        <div class="detail-section">
            <h4>📊 市场趋势</h4>
            <p>趋势方向: <strong>${trend === '↑' ? '📈 上涨' : trend === '↓' ? '📉 下降' : '➡️ 平稳'}</strong></p>
        </div>
    `;

    openDetailPanel(item.title, html);
}

/**
 * 打开新闻详情
 */
function openNewsDetail(id) {
    const item = _newsData.find(n => n.id === id);
    if (!item) return;

    const html = `
        <div class="detail-meta">
            <span class="detail-tag">${escapeHtml(item.tag || '机电动态')}</span>
            <span class="detail-date">${item.date}</span>
        </div>
        <div class="detail-desc">${escapeHtml(item.content || '')}</div>
        ${item.link && item.link !== '#' ? `
        <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="detail-link">
            查看原文 →
        </a>
        ` : ''}
    `;

    openDetailPanel(item.title, html);
}

/**
 * 打开故事详情
 */
function openStoryDetail(id) {
    const item = _storiesData.find(s => s.id === id);
    if (!item) return;

    const html = `
        ${item.image ? `<img src="${item.image}" alt="${escapeHtml(item.title)}" class="detail-image">` : ''}
        <div class="detail-desc">${escapeHtml(item.description || '')}</div>
        <div class="detail-section">
            <h4>📝 内容摘要</h4>
            <p>本文基于20年机电设计管理经验总结，涵盖从方案设计到施工调试的全周期技术要点与管理方法。</p>
        </div>
        <div class="detail-section">
            <h4>🎯 核心要点</h4>
            <ul>
                <li>设计管理需贯穿方案→扩初→招标→深化→调试全周期</li>
                <li>每个节点设置明确交付成果与验收标准</li>
                <li>重视跨专业协调与现场技术交底</li>
                <li>建立项目经验库，持续优化设计标准</li>
            </ul>
        </div>
        <div class="detail-section">
            <h4>💼 适用场景</h4>
            <p>适用于商业地产、酒店、医院、数据中心等各类建筑的机电系统设计管理参考。</p>
        </div>
    `;

    openDetailPanel(item.title, html);
}

/**
 * 获取分类中文名
 */
function getCategoryName(category) {
    const map = { policy: '政策解读', region: '区域热点', type: '楼市分析' };
    return map[category] || '综合';
}

/**
 * HTML转义
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', initDetailPanel);
