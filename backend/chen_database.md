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
