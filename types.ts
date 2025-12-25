
export enum Difficulty {
  EASY = 'Dễ',
  MEDIUM = 'Trung bình',
  HARD = 'Khó'
}

export interface GameStats {
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  timeElapsed: number;
}

export interface ZenItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  type: 'decoration' | 'powerup' | 'skin';
}

export interface NPC {
  id: string;
  name: string;
  role: string;
  avatar: string;
  imagePrompt: string;
  description: string;
  color: string;
  topic: 'Math' | 'Science' | 'IT' | 'English' | 'General';
  personality: string;
}

export const NPCS: NPC[] = [
  { 
    id: 'archimedes', 
    name: 'Đại Sư Archimedes', 
    role: 'Hiền Triết Toán Học', 
    avatar: '📐', 
    imagePrompt: 'An ancient Greek mathematician with a golden compass, standing in a library of geometric scrolls, cinematic lighting, 16:9.',
    description: 'Thử thách bạn bằng những hằng số và định lý cổ xưa.', 
    color: 'text-blue-400',
    topic: 'Math',
    personality: 'Logic và chính xác'
  },
  { 
    id: 'curie', 
    name: 'Nữ Vương Marie', 
    role: 'Nhà Khoa Học Phóng Xạ', 
    avatar: '🧪', 
    imagePrompt: 'A brilliant female scientist in a glowing laboratory with blue radium light, vintage scientific equipment, cinematic 16:9.',
    description: 'Khám phá bí mật của nguyên tử và vạn vật.', 
    color: 'text-green-400',
    topic: 'Science',
    personality: 'Khám phá và tò mò'
  },
  { 
    id: 'turing', 
    name: 'Phù Thủy Turing', 
    role: 'Bậc Thầy Thuật Toán', 
    avatar: '💻', 
    imagePrompt: 'A futuristic tech wizard in a room filled with holographic binary code and ancient gears, cyberpunk aesthetic, 16:9.',
    description: 'Rèn luyện gõ code và tư duy logic máy tính.', 
    color: 'text-purple-400',
    topic: 'IT',
    personality: 'Phân tích và trừu tượng'
  },
  { 
    id: 'shakespeare', 
    name: 'Đại Thi Hào Will', 
    role: 'Bậc Thầy Ngôn Ngữ', 
    avatar: '🖋️', 
    imagePrompt: 'A classic English playwright in a candlelit study with quills and leather books, looking out at a foggy London street, 16:9.',
    description: 'Nâng tầm vốn tiếng Anh qua văn chương đỉnh cao.', 
    color: 'text-amber-400',
    topic: 'English',
    personality: 'Lãng mạn và bay bổng'
  },
];

export const ZEN_SHOP_ITEMS: ZenItem[] = [
  { id: 'skin_cyber_ninja', name: 'Cyber Ninja', price: 12000, icon: '🥷', description: 'Gõ phím nhanh như chớp trong màn đêm.', rarity: 'Epic', type: 'skin' },
  { id: 'skin_divine_entity', name: 'Thần Tượng Cổ Đại', price: 50000, icon: '👼', description: 'Sức mạnh của các vị thần truyền vào đôi tay.', rarity: 'Legendary', type: 'skin' },
  { id: 'skin_robot_x', name: 'Robot Thế Hệ X', price: 8000, icon: '🤖', description: 'Sự chính xác tuyệt đối của máy móc.', rarity: 'Rare', type: 'skin' },
  { id: 'skin_wizard', name: 'Phù Thủy Bàn Phím', price: 15000, icon: '🧙', description: 'Mỗi phím bấm là một câu chú thuật.', rarity: 'Epic', type: 'skin' },
  { id: 'skin_monk', name: 'Thiền Sư Trẻ', price: 0, icon: '🧘', description: 'Tĩnh lặng và tập trung.', rarity: 'Common', type: 'skin' },
  { id: 'time_dilation', name: 'Ngưng Đọng Thời Gian', price: 5000, icon: '⏳', description: 'Tăng thêm thời gian cho mỗi màn chơi.', rarity: 'Rare', type: 'powerup' },
  { id: 'perfect_ego', name: 'Bản Ngã Hoàn Hảo', price: 25000, icon: '💎', description: 'Tự động gõ đúng mọi ký tự (Sức mạnh tối thượng).', rarity: 'Legendary', type: 'powerup' },
];

export const RECHARGE_PACKS = [
  { id: 'starter', name: 'Túi Zen Nhỏ', coins: 5000, price: 'Thành tựu 1', icon: '💰' },
  { id: 'pro', name: 'Rương Kho Báu', coins: 25000, price: 'Thành tựu 2', icon: '🎁' },
  { id: 'king', name: 'Kho Zen Hoàng Gia', coins: 100000, price: 'Thành tựu 3', icon: '👑' },
];
