/**
 * 机电动态与专业分享交互脚本
 */

document.addEventListener('DOMContentLoaded', () => {
    renderNews();
    renderStories();
    initShareCards();
});

/**
 * 渲染新闻列表 - 从内容管理器获取数据
 */
function renderNews() {
    const container = document.getElementById('news-grid');
    if (!container) return;

    // 优先使用内容管理器的数据
    let news = [];
    if (window.contentManager) {
        news = window.contentManager.getNews();
    }

    // 如果没有数据，使用默认数据
    if (!news || news.length === 0) {
        news = getDefaultNews();
    }

    // 保存数据供详情弹窗使用
    if (typeof setNewsData === 'function') {
        setNewsData(news);
    }

    container.innerHTML = news.map(item => createNewsCard(item)).join('');

    // 添加点击事件
    container.querySelectorAll('.news-item').forEach((card, index) => {
        card.addEventListener('click', (e) => {
            // 如果点击的是链接，不拦截
            if (e.target.tagName === 'A') return;
            if (typeof openNewsDetail === 'function') {
                openNewsDetail(news[index].id);
            }
        });
    });
}

/**
 * 获取默认新闻数据 - 基于2026年6月最新机电行业动态
 */
function getDefaultNews() {
    return [
        {
            id: 1,
            title: '2026第七届机床节启幕：三重维度重构智能制造',
            tag: '智能制造',
            content: '本届机床节以「觉知·破界·共生」为核心主题，跳出传统设备展示单一维度，直击制造业智能化升级核心痛点。展会聚焦AI驱动的智能机床、数字孪生工厂、柔性制造系统等前沿技术。',
            link: 'https://www.machine-tool-expo.com/2026',
            date: '2026-06-05'
        },
        {
            id: 2,
            title: '均普智能：智能制造装备订单增长35%',
            tag: '工业机器人',
            content: '均普智能(688306)发布最新经营数据，成套装配与检测智能制造装备订单同比增长35%，工业机器人及工业数字化解决方案业务持续扩张，6月5日主力资金净买入1236.70万元。',
            link: 'https://www.junpu-intelligent.com/news',
            date: '2026-06-05'
        },
        {
            id: 3,
            title: '住建部推进好房子建设：机电智能化成标配',
            tag: '智能建筑',
            content: '《关于推进好房子建设的指导意见》明确要求新建住宅全面执行绿色建筑标准，机电系统需预留智能化升级空间。BIM正向设计、数字孪生运维、智能安防系统将成为住宅机电标配。',
            link: 'https://www.mohurd.gov.cn/',
            date: '2026-06-04'
        },
        {
            id: 4,
            title: '智能建筑市场规模突破8200亿元',
            tag: '市场动态',
            content: '2026年中国智能建筑市场规模预计达到8200亿元，年增长率15.6%。AIoT（人工智能物联网）成为智能建筑核心技术，暖通空调系统与智能控制深度融合，节能效率提升25-40%。',
            link: 'https://www.chinabgao.com/',
            date: '2026-06-03'
        },
        {
            id: 5,
            title: '长三角轨道交通提速：机电系统升级需求旺盛',
            tag: '轨道交通',
            content: '长三角新增3条城际铁路通车，轨道交通沿线商业综合体和住宅项目机电系统需考虑振动降噪等特殊要求。TOD开发模式带动站城一体化机电系统设计新需求。',
            link: 'https://www.china-railway.com.cn/',
            date: '2026-06-02'
        },
        {
            id: 6,
            title: '房贷利率创新低：刺激二手房翻新机电改造',
            tag: '改造市场',
            content: '首套房贷利率降至3.15%历史低位，刺激二手房交易活跃。老旧二手房翻新改造带来机电系统升级需求，特别是暖通系统更新、电气线路改造、智能安防加装等。',
            link: 'https://www.pbc.gov.cn/',
            date: '2026-06-01'
        }
    ];
}

/**
 * 创建新闻卡片HTML
 */
function createNewsCard(item) {
    const date = new Date(item.date);
    const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

    const hasExternalLink = item.link && item.link !== '#' && item.link.startsWith('http');

    return `
        <article class="news-item" data-id="${item.id}">
            <div class="news-meta">
                <span class="news-tag">${escapeHtml(item.tag)}</span>
                <span class="news-date">${formattedDate}</span>
            </div>
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.content)}</p>
            ${hasExternalLink ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="news-link" onclick="event.stopPropagation();">查看原文 →</a>` : '<span class="news-link" style="color:var(--text-muted);font-size:0.8125rem;">点击卡片查看详情</span>'}
        </article>
    `;
}

/**
 * 渲染故事列表 - 从内容管理器获取数据
 */
function renderStories() {
    const container = document.getElementById('stories-grid');
    if (!container) return;

    // 优先使用内容管理器的数据
    let stories = [];
    if (window.contentManager) {
        stories = window.contentManager.getStories();
    }

    // 如果没有数据，使用默认数据
    if (!stories || stories.length === 0) {
        stories = getDefaultStories();
    }

    // 保存数据供详情弹窗使用
    if (typeof setStoriesData === 'function') {
        setStoriesData(stories);
    }

    container.innerHTML = stories.map(story => createStoryCard(story)).join('');

    // 添加点击事件
    container.querySelectorAll('.story-card').forEach((card, index) => {
        card.addEventListener('click', (e) => {
            // 如果点击的是链接，不拦截
            if (e.target.tagName === 'A') return;
            if (typeof openStoryDetail === 'function') {
                openStoryDetail(stories[index].id);
            }
        });
    });

    // 重新初始化卡片交互
    initShareCards();
}

/**
 * 获取默认故事数据 - 基于20年机电工作经验总结
 */
function getDefaultStories() {
    return [
        {
            id: 1,
            title: '暖通空调系统选型与负荷计算实战经验',
            description: '20年经验总结：空调冷负荷计算涵盖围护结构传热、内部热源、新风负荷三大维度。主机按总冷负荷110%~120%选型，数据中心/医院等连续性要求高的场所建议120%，普通办公建筑110%即可。变频离心机在40%~60%负荷区间COP最优。',
            link: '#',
            image: 'assets/mech-share-1.jpg'
        },
        {
            id: 2,
            title: '数据中心机房设计：从A级到C级的全周期管理',
            description: '依据GB50174-2017规范，数据中心分为A级（容错型）、B级（冗余型）、C级（基本型）。A级要求双路容错供电、N+N系统架构，适用于金融、医院等关键场景。设计管理需覆盖选址、机房布置、精密空调、供配电、模块化部署六大环节。',
            link: '#',
            image: 'assets/mech-share-2.jpg'
        },
        {
            id: 3,
            title: '建筑智能化系统：从综合布线到智慧运维',
            description: '综合布线系统采用模块化设计，包含工作区、水平、垂直干线、管理间、设备间、建筑群六大子系统。视频监控系统由前端采集（网络摄像机）、传输链路（POE网线/光纤）、后端NVR存储管理组成。未来趋势：AIoT+数字孪生实现预测性维护。',
            link: '#',
            image: 'assets/mech-share-3.jpg'
        },
        {
            id: 4,
            title: '机电设计管理20年：从市政管网到谐波治理',
            description: '涵盖14大专业领域：市政机电管网探测与报批、建筑给排水系统、燃气工程设计、发电机选型与机房深化、5G信号覆盖、泳池/桑拿/灯光等专项机电。核心经验：设计管理需贯穿方案→扩初→招标→深化→调试全周期，每个节点设置明确交付成果与验收标准。',
            link: '#',
            image: 'assets/mech-share-4.jpg'
        }
    ];
}

/**
 * 创建故事卡片HTML
 */
function createStoryCard(story) {
    return `
        <div class="story-card" tabindex="0" data-id="${story.id}">
            <div class="story-image">
                <img src="${story.image || 'assets/story-placeholder.jpg'}" alt="${escapeHtml(story.title)}" loading="lazy" decoding="async">
            </div>
            <div class="story-content">
                <h4>${escapeHtml(story.title)}</h4>
                <p>${escapeHtml(story.description)}</p>
                <span class="read-more">了解详情 →</span>
            </div>
        </div>
    `;
}

/**
 * 为机电专业分享卡片添加键盘可达性
 */
function initShareCards() {
    const cards = document.querySelectorAll('.story-card');
    if (!cards.length) return;

    cards.forEach(card => {
        card.setAttribute('tabindex', '0');

        // 键盘支持：Enter键打开详情
        card.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                const id = parseInt(card.getAttribute('data-id'), 10);
                if (typeof openStoryDetail === 'function' && id) {
                    openStoryDetail(id);
                }
            }
        });
    });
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
