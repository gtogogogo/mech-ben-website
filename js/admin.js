/**
 * 内容管理后台脚本
 * 提供添加、删除、管理网站内容的功能
 * 支持RSS实时新闻更新
 */

// 数据存储（使用 localStorage 持久化）
const StorageKeys = {
    TRENDS: 'site_trends',
    NEWS: 'site_news',
    STORIES: 'site_stories',
    LAST_FETCH: 'last_fetch_time'
};

// 默认热搜数据（与 trending.js 一致，包含完整 analysis 字段）
const defaultTrends = [
    {
        id: 1,
        title: "2026年6月楼市大变局：房贷利率5%→3.2%",
        category: "policy",
        tags: ["policy", "type"],
        popularity: 98,
        date: "2026-06-07",
        hot: true,
        description: "2026年6月楼市迎真正大变局，不是小涨小跌，是逻辑彻底变了！当年房贷利率5%-6%，现在能换到3.2%-3.3%，提前还贷免违约金。",
        analysis: {
            trend: "↓",
            policies: "央行持续下调LPR，多地首套房贷利率降至3.15%历史低位，显著降低购房成本。",
            suggestions: [
                "购房时机：低利率环境降低月供压力约5-8%，是入市窗口期。",
                "置换建议：高利率存量房贷可转贷至3.2%-3.3%，节省大量利息支出。"
            ],
            chartData: {
                labels: ["2023Q1", "2023Q4", "2024Q2", "2024Q4", "2025Q2", "2026Q2"],
                values: [5.2, 4.8, 4.2, 3.8, 3.5, 3.2]
            }
        }
    },
    {
        id: 2,
        title: "\"收房潮\"来袭：国企收储老房作保障房",
        category: "policy",
        tags: ["policy", "region"],
        popularity: 95,
        date: "2026-06-06",
        hot: true,
        description: "中央新定调，6月起老房子终迎来全新机遇。各地国企市场化收储合规存量旧房用作保障房、人才公寓，老破小逆袭成香饽饽。",
        analysis: {
            trend: "↑",
            policies: "依托十五五城市更新长效规划落地的系统性政策，核心包含两大板块：国企收储旧房、城市更新改造。",
            suggestions: [
                "投资信号：老破小房源挂牌量急剧缩水，成交速度堪比抢购。",
                "改造机遇：老旧二手房翻新改造带来机电系统升级需求。"
            ],
            chartData: {
                labels: ["北京", "上海", "广州", "深圳", "杭州"],
                values: [35, 42, 28, 30, 25]
            }
        }
    },
    {
        id: 3,
        title: "2026年楼市政策暖开局稳",
        category: "policy",
        tags: ["policy"],
        popularity: 92,
        date: "2026-06-05",
        hot: true,
        description: "房地产市场持续迎来利好。从中央到地方出台多项政策，通过降低购房成本、盘活存量住房等举措，支持住房消费，稳定房地产市场。",
        analysis: {
            trend: "→",
            policies: "住建部发布《关于推进好房子建设的指导意见》，明确从设计、施工、运维全生命周期提升住宅品质。",
            suggestions: [
                "政策红利：各地因城施策优化限购限贷，支持刚性和改善性住房需求。",
                "品质升级：新建住宅全面执行绿色建筑标准，智能化配置成为标配。"
            ],
            chartData: {
                labels: ["限购放松", "利率下调", "税费减免", "公积金优化", "人才补贴"],
                values: [25, 35, 15, 12, 13]
            }
        }
    },
    {
        id: 4,
        title: "李嘉诚预言应验：楼市4大转变来临",
        category: "type",
        tags: ["type", "policy"],
        popularity: 90,
        date: "2026-06-04",
        hot: true,
        description: "站在2026年6月这个时间节点，结合过往的市场规律与当下顶层政策，楼市正迎来一轮整体性变革，李嘉诚家族的市场预判正在应验。",
        analysis: {
            trend: "↑",
            policies: "李嘉诚家族持续减持内地房产资产，转向基建、能源等稳定收益领域，预示房地产市场结构性调整。",
            suggestions: [
                "市场判断：核心城市优质资产保值增值能力强，远郊区域需谨慎。",
                "投资方向：关注城市更新、旧改、保障房等政策支持领域。"
            ],
            chartData: {
                labels: ["住宅", "商业", "办公", "工业", "其他"],
                values: [45, 20, 15, 12, 8]
            }
        }
    },
    {
        id: 5,
        title: "老破小逆袭：看房人潮翻倍激增",
        category: "region",
        tags: ["region", "type"],
        popularity: 88,
        date: "2026-06-03",
        hot: true,
        description: "2026年6月1日，楼市风向标猛然掉头！昔日无人问津的\"老破小\"，摇身一变成了购房者争相抢夺的香饽饽，成交速度堪比抢购。",
        analysis: {
            trend: "↑",
            policies: "城市更新政策带动老旧小区改造，加装电梯、管网更新、外立面翻新等提升居住品质。",
            suggestions: [
                "购房策略：核心地段老破小因学区、交通便利等优势，改造后价值重估。",
                "机电关注：老旧二手房翻新带来暖通系统更新、电气线路改造需求。"
            ],
            chartData: {
                labels: ["1月", "2月", "3月", "4月", "5月", "6月"],
                values: [100, 120, 150, 180, 220, 280]
            }
        }
    },
    {
        id: 6,
        title: "武汉碳普惠：坐地铁公交可抵房贷利息",
        category: "policy",
        tags: ["policy", "region"],
        popularity: 85,
        date: "2026-06-02",
        hot: false,
        description: "武汉市\"武碳江湖\"碳普惠平台通过量化市民低碳行为构建新型激励机制，坐地铁公交可抵房贷利息，有人成功抵扣90元。",
        analysis: {
            trend: "→",
            policies: "碳普惠平台将低碳行为量化，市民通过公交出行（每次212.5克）、地铁通勤积累碳积分兑换房贷抵扣。",
            suggestions: [
                "创新模式：绿色出行与住房金融结合，引领全国城市创新。",
                "推广前景：预计更多城市将跟进类似政策，促进绿色低碳生活方式。"
            ],
            chartData: {
                labels: ["公交出行", "地铁通勤", "骑行", "步行", "新能源车"],
                values: [212, 185, 150, 80, 300]
            }
        }
    },
    {
        id: 7,
        title: "住建部：推进好房子建设，提升住宅品质",
        category: "policy",
        tags: ["policy", "type"],
        popularity: 83,
        date: "2026-06-01",
        hot: false,
        description: "住建部发布《关于推进好房子建设的指导意见》，明确从设计、施工、运维全生命周期提升住宅品质，要求新建住宅全面执行绿色建筑标准。",
        analysis: {
            trend: "↑",
            policies: "到2028年，新建住宅全面执行绿色建筑标准，装配式建筑占比达到40%以上，住宅全装修交付比例达到60%。",
            suggestions: [
                "设计响应：机电系统需预留智能化升级空间，采用模块化设计。",
                "技术重点：BIM正向设计、数字孪生运维、智能安防系统将成为标配。"
            ],
            chartData: {
                labels: ["2022", "2023", "2024", "2025", "2026", "2027E"],
                values: [15, 22, 30, 38, 45, 55]
            }
        }
    },
    {
        id: 8,
        title: "一线城市二手房成交量连续3个月回升",
        category: "region",
        tags: ["region", "type"],
        popularity: 81,
        date: "2026-05-31",
        hot: false,
        description: "北京、上海、广州、深圳四大一线城市5月二手房成交量环比均实现正增长，北京环比增长12.3%，市场活跃度明显提升。",
        analysis: {
            trend: "↑",
            policies: "一线城市持续优化调控政策：北京放宽五环外限购，上海降低非沪籍购房社保年限，广州全面取消限购。",
            suggestions: [
                "市场信号：二手房成交量回升预示市场信心恢复，置换需求释放。",
                "区域分化：核心区域优质资产保值增值能力强。"
            ],
            chartData: {
                labels: ["北京", "上海", "广州", "深圳"],
                values: [12.3, 8.7, 15.2, 10.5]
            }
        }
    },
    {
        id: 9,
        title: "房贷利率创历史新低，首套低至3.15%",
        category: "policy",
        tags: ["policy"],
        popularity: 79,
        date: "2026-05-30",
        hot: false,
        description: "央行5月下调LPR后，多地首套房贷利率降至3.15%-3.45%区间，创历史最低水平，显著降低购房成本。",
        analysis: {
            trend: "↓",
            policies: "5月20日央行下调5年期以上LPR 10个基点至3.85%，多地取消利率下限。",
            suggestions: [
                "购房时机：低利率环境降低月供压力，是入市窗口期。",
                "房企融资：开发贷利率同步下降，缓解房企资金压力。"
            ],
            chartData: {
                labels: ["2023Q1", "2023Q4", "2024Q2", "2024Q4", "2025Q2", "2026Q2"],
                values: [4.25, 4.05, 3.85, 3.65, 3.45, 3.25]
            }
        }
    },
    {
        id: 10,
        title: "智能建筑市场规模突破8200亿元",
        category: "type",
        tags: ["type"],
        popularity: 77,
        date: "2026-05-29",
        hot: false,
        description: "2026年中国智能建筑市场规模预计达到8200亿元，年增长率15.6%，物联网、AI、数字孪生技术深度融入建筑全生命周期。",
        analysis: {
            trend: "↑",
            policies: "《\"十四五\"智能建筑发展规划》提出：到2026年，新建建筑智能化系统配置率达到80%。",
            suggestions: [
                "技术方向：AIoT成为智能建筑核心，边缘计算+云端协同架构成为主流。",
                "机电融合：暖通空调系统与智能控制深度融合，节能效率提升25-40%。"
            ],
            chartData: {
                labels: ["2022", "2023", "2024", "2025", "2026E"],
                values: [5200, 5800, 6500, 7200, 8200]
            }
        }
    }
];

// 默认新闻数据（2026年6月最新）
const defaultNews = [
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
        content: '均普智能(688306)发布最新经营数据，成套装配与检测智能制造装备订单同比增长35%，工业机器人及工业数字化解决方案业务持续扩张。',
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
        content: '2026年中国智能建筑市场规模预计达到8200亿元，年增长率15.6%。AIoT成为智能建筑核心技术，暖通空调系统与智能控制深度融合，节能效率提升25-40%。',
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

const defaultStories = [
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

// ===== RSS 新闻源配置 =====
const RSS_FEEDS = {
    // 房地产新闻源
    realestate: [
        { name: '新浪房产', url: 'https://feedx.net/rss/sina/finance.xml', keywords: ['房地产', '楼市', '房价', '房贷', '住房', '土地', '房企', '楼盘', '住宅', '调控'] },
        { name: '财经头条', url: 'https://feedx.net/rss/claude/financenews.xml', keywords: ['房地产', '楼市', '房价', '房贷', '住房', '建筑'] },
    ],
    // 机电新闻源
    mechanic: [
        { name: '新浪科技', url: 'https://feedx.net/rss/sina/tech.xml', keywords: ['机电', '智能制造', '机器人', '自动化', '工业', '数控', 'BIM', '智能建筑'] },
        { name: '36氪', url: 'https://feedx.net/rss/36kr/hot-list.xml', keywords: ['机电', '制造', '机器人', '自动化', '工业', '智能'] },
    ]
};

// RSS2JSON API（免费，无需key）
const RSS2JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=';

// ===== 数据管理类 =====
class ContentManager {
    constructor() {
        // 清除旧版本的缓存数据，强制使用最新默认数据
        this._clearStaleCache();
        
        this.trends = this.loadData(StorageKeys.TRENDS, defaultTrends);
        this.news = this.loadData(StorageKeys.NEWS, defaultNews);
        this.stories = this.loadData(StorageKeys.STORIES, defaultStories);
    }

    /**
     * 清除旧版本缓存，确保使用最新数据
     */
    _clearStaleCache() {
        try {
            const version = localStorage.getItem('site_data_version');
            const CURRENT_VERSION = '2026-06-07-v6';
            if (version !== CURRENT_VERSION) {
                localStorage.removeItem(StorageKeys.TRENDS);
                localStorage.removeItem(StorageKeys.NEWS);
                localStorage.removeItem(StorageKeys.STORIES);
                localStorage.removeItem(StorageKeys.LAST_FETCH);
                localStorage.setItem('site_data_version', CURRENT_VERSION);
                console.log('数据版本更新，已清除旧缓存');
            }
        } catch (e) {}
    }

    loadData(key, defaults) {
        try {
            const data = localStorage.getItem(key);
            if (!data) return JSON.parse(JSON.stringify(defaults));
            const parsed = JSON.parse(data);
            // 验证热搜数据：必须包含 analysis 字段
            if (key === StorageKeys.TRENDS && parsed.length > 0) {
                if (!parsed[0].analysis || !parsed[0].tags) {
                    console.log('热搜数据缺少 analysis 字段，使用默认数据');
                    return JSON.parse(JSON.stringify(defaults));
                }
            }
            return parsed;
        } catch (e) {
            console.warn(`加载数据失败: ${key}`, e);
            return JSON.parse(JSON.stringify(defaults));
        }
    }

    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.warn(`保存数据失败: ${key}`, e);
        }
    }

    // 热搜管理
    addTrend(trend) {
        const newTrend = {
            id: Date.now(),
            ...trend,
            date: new Date().toISOString().split('T')[0],
            hot: trend.popularity >= 80
        };
        this.trends.unshift(newTrend);
        this.saveData(StorageKeys.TRENDS, this.trends);
        return newTrend;
    }

    deleteTrend(id) {
        this.trends = this.trends.filter(t => t.id !== id);
        this.saveData(StorageKeys.TRENDS, this.trends);
    }

    getTrends() {
        return this.trends;
    }

    // 新闻管理
    addNews(newsItem) {
        const newNews = {
            id: Date.now(),
            ...newsItem,
            date: new Date().toISOString().split('T')[0]
        };
        this.news.unshift(newNews);
        this.saveData(StorageKeys.NEWS, this.news);
        return newNews;
    }

    deleteNews(id) {
        this.news = this.news.filter(n => n.id !== id);
        this.saveData(StorageKeys.NEWS, this.news);
    }

    getNews() {
        return this.news;
    }

    // 故事管理
    addStory(story) {
        const newStory = {
            id: Date.now(),
            ...story,
            image: story.image || 'assets/story-placeholder.jpg'
        };
        this.stories.unshift(newStory);
        this.saveData(StorageKeys.STORIES, this.stories);
        return newStory;
    }

    deleteStory(id) {
        this.stories = this.stories.filter(s => s.id !== id);
        this.saveData(StorageKeys.STORIES, this.stories);
    }

    getStories() {
        return this.stories;
    }

    // 重置为默认数据
    resetAll() {
        this.trends = JSON.parse(JSON.stringify(defaultTrends));
        this.news = JSON.parse(JSON.stringify(defaultNews));
        this.stories = JSON.parse(JSON.stringify(defaultStories));
        this.saveData(StorageKeys.TRENDS, this.trends);
        this.saveData(StorageKeys.NEWS, this.news);
        this.saveData(StorageKeys.STORIES, this.stories);
    }
}

// 全局内容管理器实例
const contentManager = new ContentManager();

// ===== RSS 实时新闻获取 =====

/**
 * 从RSS源获取新闻
 */
async function fetchRSSFeed(feedUrl) {
    try {
        const response = await fetch(RSS2JSON_API + encodeURIComponent(feedUrl), {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (data.status === 'ok' && data.items && data.items.length > 0) {
            return data.items;
        }
        return [];
    } catch (e) {
        console.warn('RSS获取失败:', feedUrl, e.message);
        return [];
    }
}

/**
 * 根据关键词过滤新闻
 */
function filterByKeywords(items, keywords) {
    if (!keywords || keywords.length === 0) return items;
    return items.filter(item => {
        const text = (item.title + ' ' + (item.description || '') + ' ' + (item.content || '')).toLowerCase();
        return keywords.some(kw => text.includes(kw.toLowerCase()));
    });
}

/**
 * 将RSS项转换为新闻格式
 */
function rssItemToNews(item, tag) {
    // 清理HTML标签
    const cleanContent = (item.content || item.description || item.title || '')
        .replace(/<[^>]*>/g, '')
        .substring(0, 200);
    
    return {
        id: Date.now() + Math.random(),
        title: item.title || '未知标题',
        tag: tag,
        content: cleanContent,
        link: item.link || '#',
        date: item.pubDate ? new Date(item.pubDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    };
}

/**
 * 获取房地产新闻
 */
async function fetchRealEstateNews() {
    const allItems = [];
    const feeds = RSS_FEEDS.realestate;
    
    // 并行获取所有RSS源
    const results = await Promise.allSettled(
        feeds.map(async (feed) => {
            const items = await fetchRSSFeed(feed.url);
            const filtered = filterByKeywords(items, feed.keywords);
            return filtered.map(item => rssItemToNews(item, '房地产'));
        })
    );
    
    results.forEach(result => {
        if (result.status === 'fulfilled') {
            allItems.push(...result.value);
        }
    });
    
    // 按日期排序，取最新的
    allItems.sort((a, b) => new Date(b.date) - new Date(a.date));
    return allItems.slice(0, 12);
}

/**
 * 获取机电新闻
 */
async function fetchMechanicNews() {
    const allItems = [];
    const feeds = RSS_FEEDS.mechanic;
    
    const results = await Promise.allSettled(
        feeds.map(async (feed) => {
            const items = await fetchRSSFeed(feed.url);
            const filtered = filterByKeywords(items, feed.keywords);
            return filtered.map(item => rssItemToNews(item, '机电'));
        })
    );
    
    results.forEach(result => {
        if (result.status === 'fulfilled') {
            allItems.push(...result.value);
        }
    });
    
    allItems.sort((a, b) => new Date(b.date) - new Date(a.date));
    return allItems.slice(0, 12);
}

/**
 * 刷新所有新闻（实时更新）
 */
async function refreshAllNews() {
    console.log('开始刷新新闻...');
    
    try {
        const [realestateNews, mechanicNews] = await Promise.allSettled([
            fetchRealEstateNews(),
            fetchMechanicNews()
        ]);
        
        let updated = false;
        
        // 更新房地产新闻
        if (realestateNews.status === 'fulfilled' && realestateNews.value.length > 0) {
            // 合并：保留手动添加的新闻，更新RSS新闻
            const manualNews = contentManager.getNews().filter(n => n._manual);
            const rssNews = realestateNews.value.map(n => ({ ...n, _rss: true }));
            const mergedNews = [...rssNews, ...manualNews];
            contentManager.news = mergedNews;
            contentManager.saveData(StorageKeys.NEWS, mergedNews);
            updated = true;
        }
        
        // 更新机电新闻（追加到现有新闻中）
        if (mechanicNews.status === 'fulfilled' && mechanicNews.value.length > 0) {
            // 将机电新闻也加入新闻列表
            const mechanicItems = mechanicNews.value.map(n => ({ ...n, _rss: true }));
            // 合并去重
            const existingTitles = new Set(contentManager.news.map(n => n.title));
            mechanicItems.forEach(item => {
                if (!existingTitles.has(item.title)) {
                    contentManager.news.push(item);
                }
            });
            contentManager.saveData(StorageKeys.NEWS, contentManager.news);
            updated = true;
        }
        
        // 记录更新时间
        localStorage.setItem(StorageKeys.LAST_FETCH, new Date().toISOString());
        
        if (updated) {
            console.log('新闻刷新完成');
            // 刷新页面显示
            if (typeof renderNews === 'function') renderNews();
            if (typeof renderTrends === 'function') renderTrends();
        }
    } catch (e) {
        console.warn('新闻刷新失败:', e);
    }
    
    return contentManager.getNews();
}

/**
 * 检查是否需要自动刷新（每30分钟）
 */
function checkAutoRefresh() {
    const lastFetch = localStorage.getItem(StorageKeys.LAST_FETCH);
    const now = Date.now();
    const INTERVAL = 30 * 60 * 1000; // 30分钟
    
    if (!lastFetch || (now - new Date(lastFetch).getTime()) > INTERVAL) {
        refreshAllNews();
    }
}

// ===== 初始化管理面板 =====
document.addEventListener('DOMContentLoaded', function() {
    initAdminPanel();
    renderAdminLists();
    initForms();
    
    // 自动刷新新闻
    checkAutoRefresh();
    
    // 每30分钟自动刷新
    setInterval(checkAutoRefresh, 30 * 60 * 1000);
});

/**
 * 初始化管理面板
 */
function initAdminPanel() {
    const adminPanel = document.getElementById('admin-panel');
    const adminOverlay = document.getElementById('admin-overlay');
    const closeAdmin = document.getElementById('close-admin');

    if (!adminPanel) return;

    // 管理面板通过键盘快捷键 Ctrl+Shift+A 打开
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'A') {
            adminPanel.classList.add('open');
            if (adminOverlay) adminOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
            renderAdminLists();
        }
    });

    const closePanel = () => {
        adminPanel.classList.remove('open');
        if (adminOverlay) adminOverlay.classList.remove('open');
        document.body.style.overflow = '';
    };

    closeAdmin.addEventListener('click', closePanel);
    if (adminOverlay) adminOverlay.addEventListener('click', closePanel);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && adminPanel.classList.contains('open')) {
            closePanel();
        }
    });
}

/**
 * 渲染管理列表
 */
function renderAdminLists() {
    renderTrendList();
    renderNewsList();
    renderStoryList();
}

function renderTrendList() {
    const container = document.getElementById('trend-list');
    if (!container) return;
    const trends = contentManager.getTrends();
    container.innerHTML = trends.map(trend => `
        <div class="content-item" data-id="${trend.id}">
            <span class="content-item-title">${escapeHtml(trend.title)}</span>
            <div class="content-item-actions">
                <button class="content-item-btn delete" onclick="deleteTrend(${trend.id})" aria-label="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

function renderNewsList() {
    const container = document.getElementById('news-admin-list');
    if (!container) return;
    const news = contentManager.getNews();
    container.innerHTML = news.map(item => `
        <div class="content-item" data-id="${item.id}">
            <span class="content-item-title">${escapeHtml(item.title)}</span>
            <div class="content-item-actions">
                <button class="content-item-btn delete" onclick="deleteNews('${item.id}')" aria-label="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

function renderStoryList() {
    const container = document.getElementById('story-admin-list');
    if (!container) return;
    const stories = contentManager.getStories();
    container.innerHTML = stories.map(story => `
        <div class="content-item" data-id="${story.id}">
            <span class="content-item-title">${escapeHtml(story.title)}</span>
            <div class="content-item-actions">
                <button class="content-item-btn delete" onclick="deleteStory(${story.id})" aria-label="删除">🗑️</button>
            </div>
        </div>
    `).join('');
}

/**
 * 初始化表单
 */
function initForms() {
    const trendForm = document.getElementById('trend-form');
    if (trendForm) {
        trendForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('trend-title').value.trim();
            const category = document.getElementById('trend-category').value;
            const popularity = parseInt(document.getElementById('trend-popularity').value);
            const description = document.getElementById('trend-description').value.trim();
            if (!title) return;
            contentManager.addTrend({ title, category, popularity, description });
            trendForm.reset();
            renderTrendList();
            if (typeof renderTrends === 'function') renderTrends();
            showNotification('热搜添加成功！', 'success');
        });
    }

    const newsForm = document.getElementById('news-form');
    if (newsForm) {
        newsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('news-title').value.trim();
            const tag = document.getElementById('news-tag').value.trim();
            const content = document.getElementById('news-content').value.trim();
            const link = document.getElementById('news-link').value.trim();
            if (!title) return;
            contentManager.addNews({ title, tag, content, link, _manual: true });
            newsForm.reset();
            renderNewsList();
            if (typeof renderNews === 'function') renderNews();
            showNotification('新闻添加成功！', 'success');
        });
    }

    const storyForm = document.getElementById('story-form');
    if (storyForm) {
        storyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('story-title').value.trim();
            const description = document.getElementById('story-description').value.trim();
            const link = document.getElementById('story-link').value.trim();
            if (!title) return;
            contentManager.addStory({ title, description, link });
            storyForm.reset();
            renderStoryList();
            if (typeof renderStories === 'function') renderStories();
            showNotification('故事添加成功！', 'success');
        });
    }
}

function deleteTrend(id) {
    if (confirm('确定要删除这条热搜吗？')) {
        contentManager.deleteTrend(id);
        renderTrendList();
        if (typeof renderTrends === 'function') renderTrends();
        showNotification('热搜已删除', 'success');
    }
}

function deleteNews(id) {
    if (confirm('确定要删除这条新闻吗？')) {
        contentManager.deleteNews(id);
        renderNewsList();
        if (typeof renderNews === 'function') renderNews();
        showNotification('新闻已删除', 'success');
    }
}

function deleteStory(id) {
    if (confirm('确定要删除这个故事吗？')) {
        contentManager.deleteStory(id);
        renderStoryList();
        if (typeof renderStories === 'function') renderStories();
        showNotification('故事已删除', 'success');
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed; top: 100px; right: 30px;
        background: ${type === 'success' ? '#22c55e' : '#3b82f6'};
        color: white; padding: 16px 24px; border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000;
        font-weight: 600; animation: slideInRight 0.3s ease; max-width: 300px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
`;
document.head.appendChild(style);

// 导出
window.contentManager = contentManager;
window.deleteTrend = deleteTrend;
window.deleteNews = deleteNews;
window.deleteStory = deleteStory;
window.refreshAllNews = refreshAllNews;
