/**
 * 热搜信息显示和AI分析的JavaScript文件
 */

document.addEventListener('DOMContentLoaded', function() {
    renderTrends();
    initFilters();
});

/**
 * 渲染热搜列表 - 从内容管理器获取数据
 */
function renderTrends() {
    let trends = [];
    if (window.contentManager) {
        trends = window.contentManager.getTrends();
    }
    // 验证数据完整性，缺少 analysis 字段则使用默认数据
    if (!trends || trends.length === 0 || !trends[0].analysis) {
        trends = getDefaultTrends();
    }
    renderTrendingCards(trends);
}

/**
 * 获取默认热搜数据 - 基于2026年6月最新房地产动态
 */
function getDefaultTrends() {
    return [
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
}

/**
 * 初始化筛选和排序功能
 */
function initFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filterType = this.getAttribute('data-filter') || 'all';
            filterTrendingCards(filterType);
        });
    });

    const sortBtns = document.querySelectorAll('.sort-btn');
    sortBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            sortBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const sortType = this.getAttribute('data-sort') || 'hot';
            sortTrendingCards(sortType);
        });
    });
}

/**
 * 筛选热搜卡片
 * @param {string} filterType - 筛选类型
 */
function filterTrendingCards(filterType) {
    const cards = document.querySelectorAll('.trend-card');

    cards.forEach(card => {
        if (filterType === 'all') {
            card.style.display = '';
        } else {
            const category = card.getAttribute('data-category');
            const hasTag = card.querySelector(`.tag.${filterType}`);
            card.style.display = (category === filterType || hasTag) ? '' : 'none';
        }
    });
}

/**
 * 排序热搜卡片
 * @param {string} sortType - 排序类型
 */
function sortTrendingCards(sortType) {
    const trendingList = document.getElementById('trending-list');
    const cards = Array.from(trendingList.querySelectorAll('.trend-card'));

    cards.sort((a, b) => {
        if (sortType === 'hot') {
            const aHot = parseInt(a.getAttribute('data-popularity'), 10);
            const bHot = parseInt(b.getAttribute('data-popularity'), 10);
            return bHot - aHot;
        } else if (sortType === 'time') {
            const aTime = new Date(a.getAttribute('data-date'));
            const bTime = new Date(b.getAttribute('data-date'));
            return bTime - aTime;
        }
        return 0;
    });

    // 清空列表并重新添加排序后的卡片
    trendingList.innerHTML = '';
    cards.forEach(card => {
        trendingList.appendChild(card);
    });
}

/**
 * 渲染热搜卡片（只展示前8条）
 * @param {Array} data - 热搜数据
 */
function renderTrendingCards(data) {
    const trendingList = document.getElementById('trending-list');
    if (!trendingList) return;

    trendingList.innerHTML = '';

    // 只展示前8条
    const displayData = data.slice(0, 8);

    // 保存数据供详情弹窗使用
    if (typeof setTrendsData === 'function') {
        setTrendsData(displayData);
    }

    displayData.forEach((item) => {
        const card = createTrendingCard(item);
        // 添加点击事件打开详情
        card.addEventListener('click', () => {
            if (typeof openTrendDetail === 'function') {
                openTrendDetail(item.id);
            }
        });
        trendingList.appendChild(card);
    });
}

/**
 * 创建热搜卡片（精简版：无排名编号、无标签栏）
 * @param {Object} item - 热搜项目数据
 * @returns {HTMLElement} 热搜卡片元素
 */
function createTrendingCard(item) {
    const card = document.createElement('div');
    card.className = 'trend-card';
    card.setAttribute('data-id', item.id);
    card.setAttribute('data-category', item.category || '');
    card.setAttribute('data-popularity', item.popularity);
    card.setAttribute('data-date', item.date);

    // 格式化日期
    const date = new Date(item.date);
    const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

    card.innerHTML = `
        <h3 class="trend-title">${item.title}</h3>
        <p class="trend-desc">${item.description || ''}</p>
        <div class="trend-popularity">
            <div class="popularity-bar">
                <div class="popularity-fill" style="width: ${item.popularity}%"></div>
            </div>
            <div class="popularity-value">热度指数: ${item.popularity}/100</div>
        </div>
        <div class="trend-footer">
            <span class="trend-date">${formattedDate}</span>
            ${item.hot || item.popularity >= 80 ? '<span class="trend-hot">🔥 热门</span>' : ''}
        </div>
    `;

    return card;
}
