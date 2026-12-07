-- 2026-12-03 数据库初始化（首次创建）
CREATE DATABASE IF NOT EXISTS chenxi_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE chenxi_db;

-- 2026-12-03 表结构设计（4张表 + 测试数据）
USE chenxi_db;

DROP TABLE IF EXISTS chen_behavior;
DROP TABLE IF EXISTS chen_species;
DROP TABLE IF EXISTS chen_admin;
DROP TABLE IF EXISTS chen_user;

CREATE TABLE chen_user (
  chen_id INT AUTO_INCREMENT PRIMARY KEY,
  chen_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  chen_password VARCHAR(255) NOT NULL COMMENT '密码（明文，练习用）',
  chen_nickname VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  chen_avatar VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  chen_bio VARCHAR(255) DEFAULT NULL COMMENT '个人简介',
  chen_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE chen_admin (
  chen_id INT AUTO_INCREMENT PRIMARY KEY,
  chen_username VARCHAR(50) NOT NULL UNIQUE COMMENT '管理员账号',
  chen_password VARCHAR(255) NOT NULL COMMENT '密码',
  chen_real_name VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
  chen_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

CREATE TABLE chen_species (
  chen_id INT AUTO_INCREMENT PRIMARY KEY,
  chen_name VARCHAR(100) NOT NULL COMMENT '中文名',
  chen_latin VARCHAR(150) DEFAULT NULL COMMENT '拉丁学名',
  chen_category VARCHAR(50) NOT NULL COMMENT '分类：鱼类/珊瑚/甲壳类/软体/海鸟/哺乳动物/植物/其他',
  chen_habitat VARCHAR(255) DEFAULT NULL COMMENT '栖息海域',
  chen_depth_min INT DEFAULT NULL COMMENT '最小深度（米）',
  chen_depth_max INT DEFAULT NULL COMMENT '最大深度（米）',
  chen_intro TEXT COMMENT '简要介绍',
  chen_fact VARCHAR(255) DEFAULT NULL COMMENT '有趣事实',
  chen_image_url VARCHAR(500) DEFAULT NULL COMMENT '图片URL',
  chen_image_local VARCHAR(255) DEFAULT NULL COMMENT '本地图片路径',
  chen_views INT DEFAULT 0 COMMENT '浏览量',
  chen_favorites INT DEFAULT 0 COMMENT '收藏量',
  chen_sort INT DEFAULT 0 COMMENT '排序权重',
  chen_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  chen_updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (chen_category),
  INDEX idx_sort (chen_sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='海洋生物图册表';

CREATE TABLE chen_behavior (
  chen_id INT AUTO_INCREMENT PRIMARY KEY,
  chen_user_id INT NOT NULL COMMENT '用户ID',
  chen_species_id INT NOT NULL COMMENT '物种ID',
  chen_action VARCHAR(20) NOT NULL COMMENT '动作：view/fav/unfav',
  chen_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (chen_user_id),
  INDEX idx_species (chen_species_id),
  INDEX idx_action (chen_action),
  CONSTRAINT fk_behavior_user FOREIGN KEY (chen_user_id) REFERENCES chen_user(chen_id) ON DELETE CASCADE,
  CONSTRAINT fk_behavior_species FOREIGN KEY (chen_species_id) REFERENCES chen_species(chen_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户行为表';

-- ============== 测试数据：chen_user（10条）==============
INSERT INTO chen_user (chen_username, chen_password, chen_nickname, chen_bio) VALUES
('alice',   '123456',   '小美人鱼', '热爱海洋的潜水员'),
('bob',     '123456',   'Bob老师',  '海洋生物学爱好者'),
('carol',   '123456',   '珊瑚守护者','珊瑚礁保护志愿者'),
('david',   '123456',   '深海探险家','喜欢夜晚潜水'),
('emma',    '123456',   '海鸥Emma', '海边长大的摄影师'),
('frank',   '123456',   'Frank船长','渔民之子'),
('grace',   '123456',   'Grace',    '海洋博物馆实习生'),
('henry',   '123456',   '墨鱼先生', '章鱼研究硕士'),
('irene',   '123456',   'Irene',    '冲浪教练'),
('jack',    '123456',   'Jack',     '海底世界讲解员');

-- ============== 测试数据：chen_admin（2条）==============
INSERT INTO chen_admin (chen_username, chen_password, chen_real_name) VALUES
('admin', 'admin123', '陈曦'),
('root',  'root',     '超级管理员');

-- ============== 测试数据：chen_species（12条，覆盖8个分类）==============
INSERT INTO chen_species (chen_name, chen_latin, chen_category, chen_habitat, chen_depth_min, chen_depth_max, chen_intro, chen_fact, chen_image_local, chen_views, chen_favorites, chen_sort) VALUES
('蓝鲸',       'Balaenoptera musculus', '哺乳动物', '全球海域', 0, 200, '地球上已知最大的动物，体长可达30米以上。以磷虾为食，一次可吞食4吨。', '蓝鲸的心脏大到一个人可以爬进去，舌头上能站50个人。', 'whale.jpg', 1256, 328, 100),
('小丑鱼',     'Amphiprioninae',        '鱼类',     '印度洋-太平洋珊瑚礁', 1, 15, '因电影《海底总动员》而闻名，与海葵共生，不怕海葵毒刺。', '世界上所有小丑鱼出生时都是雄性，群体中最大的个体会变成雌性。', 'clownfish.jpg', 987, 256, 90),
('脑纹珊瑚',   'Diploria labyrinthiformis','珊瑚',    '加勒比海珊瑚礁', 1, 30, '因其表面像大脑纹路而得名，是一种大型块状造礁珊瑚。', '脑纹珊瑚每年生长约1厘米，寿命可达900年以上。', 'coral.jpg', 432, 98, 60),
('帝王蟹',     'Paralithodes camtschaticus','甲壳类','北太平洋冷水海域', 10, 200, '世界上最大的甲壳类动物之一，蟹腿展开可达1.8米。', '帝王蟹其实不是真正的螃蟹，它们和寄居蟹的亲缘关系更近。', 'kingcrab.jpg', 678, 145, 75),
('大白鲨',     'Carcharodon carcharias','鱼类',     '温带海域沿岸', 0, 250, '顶级掠食者，拥有多排锋利牙齿，咬合力惊人。', '大白鲨是变温动物，可以通过特殊血液循环让体温高于周围水温。', 'shark.jpg', 1567, 412, 110),
('宽吻海豚',   'Tursiops truncatus',    '哺乳动物', '温带和热带海域', 0, 610, '高智商海洋哺乳动物，以回声定位沟通和捕食。', '宽吻海豚会给人类起名字——它们用独特的哨声标识彼此。', 'dolphin.jpg', 1123, 289, 95),
('紫海胆',     'Strongylocentrotus purpuratus','其他','东北太平洋潮间带', 0, 90, '紫色球形棘皮动物，用五颗牙齿状结构刮食海藻。', '海胆可以活200年以上，是海洋中最长寿的动物之一。', 'urchin.jpg', 234, 56, 40),
('帝企鹅',     'Aptenodytes forsteri',  '海鸟',     '南极大陆周边', 0, 500, '现存体型最大的企鹅，可潜入500米深海中屏息20分钟。', '帝企鹅在-50°C的南极冬季孵化幼崽，企鹅爸爸会不吃不喝站2个月。', 'penguin.jpg', 876, 201, 85),
('绿海龟',     'Chelonia mydas',        '爬行动物', '热带和亚热带海域', 0, 400, '在海洋中生活了1亿多年的古老物种，成年后基本杂食。', '绿海龟会回到自己出生的那片海滩产卵，即使漂洋过海数千公里。', 'turtle.jpg', 1432, 367, 105),
('虎斑乌贼',   'Sepia pharaonis',       '软体',     '红海、波斯湾', 10, 100, '具有卓越变色能力的头足类动物，是章鱼的近亲。', '乌贼有三个心脏、蓝色血液，是地球上最聪明的无脊椎动物。', 'squid.jpg', 543, 121, 65),
('巨藻',       'Macrocystis pyrifera',  '植物',     '东太平洋冷水区', 2, 30, '地球上已知生长最快的生物，每天可长约45厘米。', '巨藻形成的水下森林是海豹、海獭等无数海洋生物的家园。', 'kelp.jpg', 198, 43, 30),
('水母',       'Aurelia aurita',        '其他',     '全球温带海域', 0, 200, '身体95%由水组成的透明浮游动物，已经存在超过5亿年。', '水母没有大脑、心脏和血液，部分品种的毒液可致人死亡。', 'jellyfish.jpg', 765, 178, 80);

-- ============== 测试数据：chen_behavior（15条）==============
INSERT INTO chen_behavior (chen_user_id, chen_species_id, chen_action) VALUES
(1, 1, 'view'),  (1, 2, 'view'),  (1, 2, 'fav'),  (1, 6, 'fav'),
(2, 1, 'view'),  (2, 5, 'view'),  (2, 5, 'fav'),
(3, 3, 'view'),  (3, 3, 'fav'),  (3, 11, 'view'),
(4, 5, 'view'),  (4, 4, 'view'),  (4, 8, 'fav'),
(5, 6, 'view'),  (5, 9, 'view');

-- 2026-12-07 管理后台物种数据与前台图册同步（36 条，覆盖全部前台分类）
USE chenxi_db;
DELETE FROM chen_behavior;
DELETE FROM chen_species;

INSERT INTO chen_species (chen_id, chen_name, chen_latin, chen_category, chen_habitat, chen_intro, chen_fact, chen_image_local, chen_views, chen_favorites, chen_sort) VALUES
(101, '海鲇', 'Arius maculatus', '海水鱼', '近海泥沙底、河口咸淡水交汇处', '海鲇是一类常见的近海底层鱼类，头部宽扁、口大，通常依靠触须在泥沙底质中搜寻小型甲壳类和底栖动物。它们对河口咸淡水环境适应力较强，是沿岸渔业中较常见的渔获之一。', '海鲇的触须像“水下探针”，能帮助它在浑浊水域中辨认食物。', 'images/chen_card_fish_01.jpg', 9, 3, 9),
(102, '锯点东方鲀', 'Takifugu alboplumbeus', '海水鱼', '温带近海、河口及浅海底栖环境', '锯点东方鲀属于东方鲀属，体表和尾部常带有细密斑点。它遇险时会吸入水或空气使身体鼓起，借此吓退捕食者。东方鲀类部分内脏含有毒素，观察时请不要随意触碰或食用。', '它鼓气时体积能膨胀到平时的数倍，是海洋里著名的“气球鱼”。', 'images/chen_card_fish_02.jpg', 14, 4, 14),
(103, '锯点东方鲀', 'Takifugu alboplumbeus', '海水鱼', '浅海海草床、泥沙底和河口区域', '这张记录展示了一只被安全握持的东方鲀。它的背部底色较深，体侧带有浅色细纹，腹部颜色偏白，是东方鲀类典型的保护色搭配。鉴定时可重点观察斑点、尾鳍纹路和体形比例。', '东方鲀的牙齿愈合形成坚硬的“喙”，能咬碎贝类和甲壳。', 'images/chen_card_fish_03.jpg', 11, 3, 11),
(104, '尾斑光鳃鱼', 'Chromis notata', '海水鱼', '岩礁、珊瑚礁外缘及浅水礁坡', '尾斑光鳃鱼体形小巧，常成群活动在岩礁或珊瑚礁附近。它们以浮游动物和小型底栖生物为食，尾柄附近的浅色斑块是野外辨认的重要线索。', '雀鲷类和光鳃鱼常混群觅食，远远看去像一片移动的小型鱼群。', 'images/chen_card_fish_04.jpg', 36, 11, 36),
(105, '子陵吻虾虎鱼', 'Rhinogobius giurinus', '淡水鱼', '清澈溪流、河滩浅水区及河口淡水段', '子陵吻虾虎鱼是溪流和河口常见的小型底栖鱼，头部略扁，胸鳍宽大，善于在石块间停留和快速突进。它以水生昆虫、小型甲壳类为食，是溪流水体健康的常见指示物种之一。', '虾虎鱼腹鳍常愈合成吸盘状，能把自己固定在急流中的石头上。', 'images/chen_card_fish_05.jpg', 10, 3, 10),
(106, '杂色杜父鱼', 'Cottus poecilopus', '淡水鱼', '水温较低的溪流、山涧和砾石河床', '杂色杜父鱼体色斑驳，能很好地融入砾石底环境。它行动较慢，主要伏在石缝等待小型无脊椎动物经过，是冷凉溪流中典型的底栖鱼类。', '杜父鱼宽大的胸鳍像一把“小扇子”，能帮助它在溪流底部稳定停留。', 'images/chen_card_fish_06.jpg', 17, 5, 17),
(107, '油鼬', 'Anguilla japonica', '淡水鱼', '近岸浅水、河口及钓场周边', '这张渔获记录来自近岸水域，画面中的细长鱼体容易与鳗形鱼类混淆。野外快速记录时，可先保存体色、头部比例和尾鳍形状，再结合更多角度图片进行鉴定。', '同一张照片中出现多个候选名称，通常表示鉴定者还在比较相似种。', 'images/chen_card_fish_07.jpg', 19, 6, 19),
(108, '颈带鲻', 'Crenimugil crenilabis', '海水鱼', '浅海、河口、红树林边缘及泥沙底质水域', '颈带鲻体形修长，常见于浅海和河口区域，常在水面附近成小群游动。它以藻类和有机碎屑为主食，对近岸营养物质循环有一定作用。', '鲻科鱼类适应力强，有些种类能进入淡水河流活动。', 'images/chen_card_fish_08.jpg', 19, 6, 19),
(109, '长棘银鲈', 'Gerres filamentosus', '海水鱼', '近海浅水、河口和泥沙底质海域', '长棘银鲈体形侧扁，银灰色体侧带有细小横纹，常出现在近海浅水区和河口。它以小型底栖无脊椎动物为食，是常见的近岸经济性鱼类之一。', '银鲈类的背鳍棘细长，游泳时若能展开会显得格外醒目。', 'images/chen_card_fish_09.jpg', 47, 14, 47),
(110, '罗氏沼虾', 'Macrobrachium rosenbergii', '甲壳类', '河流、池塘、河口咸淡水区域', '罗氏沼虾是世界上常见的大型淡水虾之一，幼体需要在咸淡水中发育，成虾多生活在河流、池塘和河口区域。它的第二步足粗长，是辨认成体雄虾的重要特征。', '罗氏沼虾生长快、适应性强，是淡水养殖中很常见的品种。', 'images/chen_card_fish_10.jpg', 27, 8, 27),
(111, '小体鲱', 'Spratelloides delicatulus', '海水鱼', '近海表层、海湾和沿岸上升流区域', '这张渔获记录里的小型鱼类体形细长、银白色，常成群出现在近海表层。小体鲱类以浮游动物为主食，是许多大型鱼类和海鸟的重要食物来源。', '成群的小鱼通过同步转向来降低被捕食的风险。', 'images/chen_card_fish_11.jpg', 38, 11, 38),
(112, '文蛤', 'Meretrix meretrix', '软体类', '潮间带沙滩、浅海泥沙底', '文蛤是潮间带至浅海常见的双壳类，外壳颜色变化较大，常带有褐色或灰色斑纹。它靠斧足在沙泥中移动，并通过入水管过滤海水中的藻类和有机颗粒。', '文蛤贝壳上的同心生长纹，会随生长环境和年龄逐渐变密。', 'images/chen_card_fish_12.jpg', 15, 5, 15),
(113, '似眼鳢', 'Channa asiatica', '淡水鱼', '淡水溪流、池塘和水草丰茂的浅水区', '鳢类通常体形细长，头部略扁，善于潜伏在水草或石缝旁伏击猎物。似眼鳢的体侧斑纹和鳍色变化较明显，记录时最好同时拍摄侧面与背面。', '鳢类能辅助呼吸，在低氧水体中也能短时间存活。', 'images/chen_card_fish_13.jpg', 37, 11, 37),
(114, '麦穗鱼', 'Pseudorasbora parva', '淡水鱼', '池塘、沟渠、溪流缓流区', '麦穗鱼是一种小型淡水鱼，体侧常有一条较明显的暗色纵带。它适应力强，常成群活动在水草边和缓流浅水区，以浮游动物和小型水生昆虫为食。', '麦穗鱼虽然个头小，但繁殖快，容易在新的水域形成稳定种群。', 'images/chen_card_fish_14.jpg', 10, 3, 10),
(115, '黄颡鱼', 'Pelteobagrus fulvidraco', '淡水鱼', '河流、湖泊、池塘的泥沙底区域', '黄颡鱼体色黄褐，头部宽扁，具有明显的触须，是淡水底层常见的杂食性鱼类。它多在夜间活动，觅食水生昆虫、小型甲壳类和有机碎屑。', '黄颡鱼的胸鳍棘较硬，拿取时应避免被扎伤。', 'images/chen_card_fish_15.jpg', 29, 9, 29),
(116, '光辉圆扇蟹', 'Xanthius exasperatus', '甲壳类', '潮间带礁石、浅海珊瑚礁边缘', '圆扇蟹类体形较扁，甲壳表面常有颗粒或斑纹，多栖息在潮间带岩石缝隙和珊瑚礁边缘。它们行动灵活，主要以藻类和小型有机碎屑为食。', '蟹类的甲壳会随生长定期蜕换，新壳硬化前尤其柔软。', 'images/chen_card_fish_16.jpg', 20, 6, 20),
(117, '康培氏衔虾虎鱼', 'Exyrias belissimus', '海水鱼', '浅海礁区、珊瑚礁缝隙和沙底', '衔虾虎鱼类体形小巧，常伏在礁石或珊瑚附近的沙面上，遇到惊扰会迅速钻入缝隙。它们以小型底栖动物为食，是礁区隐蔽而常见的小型鱼类。', '许多虾虎鱼会和枪虾共居，形成“哨兵与掘洞者”的合作关系。', 'images/chen_card_fish_17.jpg', 45, 14, 45),
(118, '罗氏沼虾', 'Macrobrachium rosenbergii', '甲壳类', '河口、淡水池塘和近岸浅水', '这筐渔获以沼虾为主，个体大小差异明显，体色从青灰到褐色不等。罗氏沼虾成体第二步足发达，幼体阶段则更接近普通小虾的外形。', '同一批渔获中常混有不同虾类，按额剑和步足特征更容易区分。', 'images/chen_card_fish_18.jpg', 27, 8, 27),
(119, '日本燕魟', 'Gymnura japonica', '软骨鱼', '近海沙泥底、河口浅水区', '日本燕魟是燕魟科的小型魟类，体盘宽大呈菱形，尾部细短。它常在近岸沙泥底活动，遇到惊扰会快速扇动胸鳍把身体贴进沙面。照片中的个体被暂养在浅盆里，可以清楚看到它宽扁的体盘。', '燕魟的尾鳍已经退化，游泳时主要依靠体盘像翅膀一样上下扇动。', 'images/chen_extra_01.jpg', 14, 4, 14),
(120, '花点窄尾魟', 'Himantura uarnak', '软骨鱼', '近海沙底、暗礁外围和河口', '花点窄尾魟体盘上分布着细密的花斑，尾部细长如鞭。它们常把身体埋进沙里，只露出眼睛和呼吸孔观察四周。照片中是几尾被临时安置在网箱里的幼体，属于渔获记录。', '魟类把身体埋进沙里时，背上的花纹会与沙砾融为一体，很难被发现。', 'images/chen_extra_02.jpg', 13, 4, 13),
(121, '孔鳐', 'Raja porosa', '软骨鱼', '温带近海、泥沙底质和较深的大陆架', '孔鳐体盘扁平，背面常布满细小刺粒和浅色斑点，是温带近海常见的底层软骨鱼。照片记录的是蓝桶中的一尾个体，体色与桶底反光形成对比。', '鳐类没有鱼鳔，靠调整身体角度和胸鳍摆动来控制在水层中的位置。', 'images/chen_extra_03.jpg', 9, 3, 9),
(122, '海马齿', 'Sesuvium portulacastrum', '植物类', '海岸沙滩、盐碱湿地、红树林边缘', '海马齿是生长在海岸沙地、盐碱湿地的多肉质草本植物，茎叶肥厚，能储存水分并耐受盐分。照片记录的是它在路边石缝和落叶间蔓延生长的状态。', '海马齿的叶表有盐腺，可以把体内多余的盐分排出叶面。', 'images/chen_extra_04.jpg', 35, 11, 35),
(123, '蝴蝶兰属', 'Phalaenopsis', '植物类', '室内栽培、温室及温暖湿润的林下环境', '蝴蝶兰属是常见的观赏兰科植物，花朵形似飞蝶，喜温暖湿润的环境。照片中的盆栽个体花色偏紫红，花序从叶腋抽出，是家庭和温室里很常见的栽培兰花。', '蝴蝶兰的气生根也能进行光合作用，靠根表吸收空气中的水汽。', 'images/chen_extra_05.jpg', 22, 7, 22),
(124, '寒兰', 'Cymbidium kanran', '植物类', '山地林下腐殖土、庭院盆栽和阴湿石缝', '寒兰是兰属中的地生兰，叶片细长挺立，多在秋冬开花，香气清幽。照片中的寒兰被栽在石缝边的浅盆里，叶姿自然，周围还长着一些附生小草。', '兰属植物的根系与真菌共生，移栽时保留一部分原土更利于成活。', 'images/chen_extra_06.jpg', 10, 3, 10),
(125, '丛柳珊瑚科', 'Plexauridae', '珊瑚类', '珊瑚礁外缘、礁坡和流速较大的硬底', '丛柳珊瑚科的群体常呈树枝状，表面密布水螅体，颜色多为红色、橙色或黄色。照片中的群体附着在礁石上，在水中展开时像一丛红色灌木。', '柳珊瑚的“树枝”内部有石灰质骨轴，能支撑群体在流水中迎流展开。', 'images/chen_extra_07.jpg', 42, 13, 42),
(126, '纵条肌海葵', 'Haliplanella luciae', '珊瑚类', '潮间带岩缝、贝壳表面、浅海硬底', '纵条肌海葵身体呈柱状，触手细密，多附着在贝壳、石块和潮间带缝隙中。照片中的个体缩成一团贴在螺壳表面，是受惊后常见的收缩状态。', '海葵受到惊扰时会迅速收缩触手，缩小体积以躲避捕食者。', 'images/chen_extra_08.jpg', 26, 8, 26),
(127, '安朵仙水母', 'Cassiopea andromeda', '珊瑚类', '热带浅海沙底、海草床和红树林边缘', '安朵仙水母属于倒立水母，常以触手朝上的姿态停在浅海底，通过体内的共生藻获取部分营养。照片中的个体被暂养在透明玻璃碗里，呈乳白色半透明状。', '倒立水母会周期性翻转让共生藻获得充足光照。', 'images/chen_extra_09.jpg', 29, 9, 29),
(128, '黑颈乌龟', 'Mauremys nigricans', '两栖类', '山溪、池塘和湿润的林地边缘', '黑颈乌龟是淡水龟类，背甲多为深色，颈部和四肢常带浅色纹路。照片是背甲俯视特写，可以清楚看到盾片的排列和中央的棱线。', '龟类背甲的盾片数量和排列方式是鉴定种类的重要依据。', 'images/chen_extra_10.jpg', 31, 9, 31),
(129, '乌龟', 'Mauremys reevesii', '两栖类', '池塘、河流、稻田等淡水环境', '乌龟是常见的淡水龟，背甲上有三条清晰的纵棱，头部和四肢常带细纹。它适应力强，广泛分布于池塘、河流和稻田等静水或缓流环境。', '乌龟的性别在孵化期由巢温决定，温度偏高时更容易孵出雌龟。', 'images/chen_extra_11.jpg', 32, 10, 32),
(130, '东方蝾螈', 'Cynops orientalis', '两栖类', '山区溪流、林下潮湿腐叶和石缝', '东方蝾螈体型娇小，体色深褐，腹部常见橙红色斑块。它们多在阴湿的山溪、林地和腐叶间活动，雨后尤其容易遇到。照片记录的是它停在泥地上的样子。', '蝾螈皮肤裸露，需要保持湿润才能正常呼吸。', 'images/chen_extra_12.jpg', 15, 5, 15),
(131, '北红尾鸲', 'Phoenicurus auroreus', '鸟兽类', '林缘、灌丛、公园和村落周边', '北红尾鸲是常见的小型鸣禽，雄鸟胸口偏橙红、尾羽红褐，常在灌木和枝头间跳跃觅食。照片记录的是它在树梢停留的瞬间，背景是晴朗的天空。', '北红尾鸲喜欢在人类居住区附近筑巢，常把巢建在墙缝或旧管道里。', 'images/chen_extra_13.jpg', 23, 7, 23),
(132, '獴科', 'Herpestidae', '鸟兽类', '灌丛、草地和林地边缘', '獴科动物体形细长、四肢较短，常以直立姿态观察四周。照片中的个体在道路上直立张望，是典型的警戒动作，附近可能还有同群个体活动。', '獴类动作敏捷，部分种类对蛇毒有较强的耐受能力。', 'images/chen_extra_14.jpg', 42, 13, 42),
(133, '帝企鹅', 'Aptenodytes forsteri', '鸟兽类', '南极海冰边缘和寒冷海域', '帝企鹅是体型最大的企鹅，成年个体颈部两侧有醒目的橙黄色斑块。照片中它正在水中快速游动，身体呈流线型，翅膀像桨一样划水。', '帝企鹅能在南极冬季孵蛋，靠群体紧紧挤在一起抵御严寒。', 'images/chen_extra_15.jpg', 8, 2, 8),
(134, '黑鮟鱇', 'Lophiomus setigerus', '其他类', '近海泥沙底、较深的大陆架水域', '黑鮟鱇是底层鱼类，头部宽大、口裂极宽，体表柔软无鳞。照片记录的是被端上餐桌的鱼头，仍能看出它标志性的大嘴和细密牙齿。', '鮟鱇类的第一背鳍棘特化成“钓竿”，用来引诱猎物靠近。', 'images/chen_extra_16.jpg', 33, 10, 33),
(135, '中华刺鳅', 'Sinobdella sinensis', '其他类', '淡水溪流、池塘和水草茂密处', '中华刺鳅体形细长如鳗，背鳍前部有一排分离的小刺，常潜伏在水草和石缝中。照片采用了手绘记录的方式，清晰展示了它体侧的纵纹和细长体态。', '刺鳅能用肠道辅助呼吸，在水体缺氧时也能维持一段时间。', 'images/chen_extra_17.jpg', 90, 27, 90),
(136, '水蚤', 'Daphnia pulex', '其他类', '池塘、湖泊和缓流河道的表层水体', '水蚤是常见的小型浮游甲壳动物，身体包裹在透明的甲壳中，靠触角划水跳跃前进。照片中一只水蚤停留在浅水容器底部，是日常观察浮游生物时容易遇到的对象。', '水蚤的身体透明，复眼和肠道可以透过甲壳直接看到。', 'images/chen_extra_18.jpg', 58, 17, 58);

-- 行为日志（54 条，对应新的物种 ID）
INSERT INTO chen_behavior (chen_user_id, chen_species_id, chen_action) VALUES
(1, 101, 'view'), (1, 101, 'fav'), (2, 102, 'view'), (3, 103, 'view'), (3, 103, 'fav'), (4, 104, 'view'), (5, 105, 'view'), (5, 105, 'fav'), (6, 106, 'view'), (7, 107, 'view'), (7, 107, 'fav'), (8, 108, 'view'), (9, 109, 'view'), (9, 109, 'fav'), (10, 110, 'view'), (1, 111, 'view'), (1, 111, 'fav'), (2, 112, 'view'), (3, 113, 'view'), (3, 113, 'fav'), (4, 114, 'view'), (5, 115, 'view'), (5, 115, 'fav'), (6, 116, 'view'), (7, 117, 'view'), (7, 117, 'fav'), (8, 118, 'view'), (9, 119, 'view'), (9, 119, 'fav'), (10, 120, 'view'), (1, 121, 'view'), (1, 121, 'fav'), (2, 122, 'view'), (3, 123, 'view'), (3, 123, 'fav'), (4, 124, 'view'), (5, 125, 'view'), (5, 125, 'fav'), (6, 126, 'view'), (7, 127, 'view'), (7, 127, 'fav'), (8, 128, 'view'), (9, 129, 'view'), (9, 129, 'fav'), (10, 130, 'view'), (1, 131, 'view'), (1, 131, 'fav'), (2, 132, 'view'), (3, 133, 'view'), (3, 133, 'fav'), (4, 134, 'view'), (5, 135, 'view'), (5, 135, 'fav'), (6, 136, 'view');
