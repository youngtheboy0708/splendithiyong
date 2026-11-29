// 자동 생성 파일 — scripts/gen-cards.mjs 로 생성됨. 직접 수정하지 말 것.
// 원작 Splendor 수치 밸런스 기반 (90장 + 귀족 10종).
import type { Card, Noble } from './types';

export const ALL_CARDS: Card[] = [
  {
    "id": "t1-01",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 1,
      "onyx": 0
    }
  },
  {
    "id": "t1-02",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 2,
      "ruby": 1,
      "diamond": 1,
      "onyx": 0
    }
  },
  {
    "id": "t1-03",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 2,
      "ruby": 1,
      "diamond": 2,
      "onyx": 0
    }
  },
  {
    "id": "t1-04",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 0,
      "onyx": 1
    }
  },
  {
    "id": "t1-05",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 0,
      "ruby": 1,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-06",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 2,
      "onyx": 0
    }
  },
  {
    "id": "t1-07",
    "tier": 1,
    "bonus": "onyx",
    "points": 0,
    "cost": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-08",
    "tier": 1,
    "bonus": "onyx",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 4,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-09",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 0,
      "ruby": 1,
      "diamond": 1,
      "onyx": 1
    }
  },
  {
    "id": "t1-10",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 1,
      "onyx": 1
    }
  },
  {
    "id": "t1-11",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 1,
      "onyx": 0
    }
  },
  {
    "id": "t1-12",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 3,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-13",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 1,
      "onyx": 2
    }
  },
  {
    "id": "t1-14",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 2
    }
  },
  {
    "id": "t1-15",
    "tier": 1,
    "bonus": "sapphire",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t1-16",
    "tier": 1,
    "bonus": "sapphire",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 4,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-17",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 0,
      "onyx": 1
    }
  },
  {
    "id": "t1-18",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 0,
      "onyx": 1
    }
  },
  {
    "id": "t1-19",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 2,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 0,
      "onyx": 1
    }
  },
  {
    "id": "t1-20",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 1,
      "ruby": 0,
      "diamond": 3,
      "onyx": 1
    }
  },
  {
    "id": "t1-21",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 0,
      "onyx": 1
    }
  },
  {
    "id": "t1-22",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 0,
      "onyx": 2
    }
  },
  {
    "id": "t1-23",
    "tier": 1,
    "bonus": "diamond",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-24",
    "tier": 1,
    "bonus": "diamond",
    "points": 1,
    "cost": {
      "emerald": 4,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-25",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 1,
      "onyx": 1
    }
  },
  {
    "id": "t1-26",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 1,
      "ruby": 1,
      "diamond": 1,
      "onyx": 2
    }
  },
  {
    "id": "t1-27",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 1,
      "ruby": 2,
      "diamond": 0,
      "onyx": 2
    }
  },
  {
    "id": "t1-28",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 1,
      "onyx": 0
    }
  },
  {
    "id": "t1-29",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 1,
      "ruby": 0,
      "diamond": 2,
      "onyx": 0
    }
  },
  {
    "id": "t1-30",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 2,
      "ruby": 2,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-31",
    "tier": 1,
    "bonus": "emerald",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-32",
    "tier": 1,
    "bonus": "emerald",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 4
    }
  },
  {
    "id": "t1-33",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 1,
      "ruby": 0,
      "diamond": 1,
      "onyx": 1
    }
  },
  {
    "id": "t1-34",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 1,
      "ruby": 0,
      "diamond": 2,
      "onyx": 1
    }
  },
  {
    "id": "t1-35",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 2,
      "onyx": 2
    }
  },
  {
    "id": "t1-36",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 1,
      "diamond": 1,
      "onyx": 3
    }
  },
  {
    "id": "t1-37",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 1,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t1-38",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 2,
      "onyx": 0
    }
  },
  {
    "id": "t1-39",
    "tier": 1,
    "bonus": "ruby",
    "points": 0,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "t1-40",
    "tier": 1,
    "bonus": "ruby",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 4,
      "onyx": 0
    }
  },
  {
    "id": "t2-01",
    "tier": 2,
    "bonus": "onyx",
    "points": 1,
    "cost": {
      "emerald": 2,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "t2-02",
    "tier": 2,
    "bonus": "onyx",
    "points": 1,
    "cost": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 3,
      "onyx": 2
    }
  },
  {
    "id": "t2-03",
    "tier": 2,
    "bonus": "onyx",
    "points": 2,
    "cost": {
      "emerald": 4,
      "sapphire": 1,
      "ruby": 2,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-04",
    "tier": 2,
    "bonus": "onyx",
    "points": 2,
    "cost": {
      "emerald": 5,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-05",
    "tier": 2,
    "bonus": "onyx",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 5,
      "onyx": 0
    }
  },
  {
    "id": "t2-06",
    "tier": 2,
    "bonus": "onyx",
    "points": 3,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 6
    }
  },
  {
    "id": "t2-07",
    "tier": 2,
    "bonus": "sapphire",
    "points": 1,
    "cost": {
      "emerald": 2,
      "sapphire": 2,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-08",
    "tier": 2,
    "bonus": "sapphire",
    "points": 1,
    "cost": {
      "emerald": 3,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t2-09",
    "tier": 2,
    "bonus": "sapphire",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 5,
      "onyx": 0
    }
  },
  {
    "id": "t2-10",
    "tier": 2,
    "bonus": "sapphire",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 1,
      "diamond": 2,
      "onyx": 4
    }
  },
  {
    "id": "t2-11",
    "tier": 2,
    "bonus": "sapphire",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 5,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-12",
    "tier": 2,
    "bonus": "sapphire",
    "points": 3,
    "cost": {
      "emerald": 0,
      "sapphire": 6,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-13",
    "tier": 2,
    "bonus": "diamond",
    "points": 1,
    "cost": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 0,
      "onyx": 2
    }
  },
  {
    "id": "t2-14",
    "tier": 2,
    "bonus": "diamond",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 3,
      "diamond": 2,
      "onyx": 0
    }
  },
  {
    "id": "t2-15",
    "tier": 2,
    "bonus": "diamond",
    "points": 2,
    "cost": {
      "emerald": 1,
      "sapphire": 0,
      "ruby": 4,
      "diamond": 0,
      "onyx": 2
    }
  },
  {
    "id": "t2-16",
    "tier": 2,
    "bonus": "diamond",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 5,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t2-17",
    "tier": 2,
    "bonus": "diamond",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 5,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-18",
    "tier": 2,
    "bonus": "diamond",
    "points": 3,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 6,
      "onyx": 0
    }
  },
  {
    "id": "t2-19",
    "tier": 2,
    "bonus": "emerald",
    "points": 1,
    "cost": {
      "emerald": 2,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "t2-20",
    "tier": 2,
    "bonus": "emerald",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 2,
      "onyx": 2
    }
  },
  {
    "id": "t2-21",
    "tier": 2,
    "bonus": "emerald",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 2,
      "ruby": 0,
      "diamond": 4,
      "onyx": 1
    }
  },
  {
    "id": "t2-22",
    "tier": 2,
    "bonus": "emerald",
    "points": 2,
    "cost": {
      "emerald": 3,
      "sapphire": 5,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-23",
    "tier": 2,
    "bonus": "emerald",
    "points": 2,
    "cost": {
      "emerald": 5,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-24",
    "tier": 2,
    "bonus": "emerald",
    "points": 3,
    "cost": {
      "emerald": 6,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t2-25",
    "tier": 2,
    "bonus": "ruby",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 2,
      "diamond": 2,
      "onyx": 3
    }
  },
  {
    "id": "t2-26",
    "tier": 2,
    "bonus": "ruby",
    "points": 1,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 2,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t2-27",
    "tier": 2,
    "bonus": "ruby",
    "points": 2,
    "cost": {
      "emerald": 2,
      "sapphire": 4,
      "ruby": 0,
      "diamond": 1,
      "onyx": 0
    }
  },
  {
    "id": "t2-28",
    "tier": 2,
    "bonus": "ruby",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 3,
      "onyx": 5
    }
  },
  {
    "id": "t2-29",
    "tier": 2,
    "bonus": "ruby",
    "points": 2,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 5
    }
  },
  {
    "id": "t2-30",
    "tier": 2,
    "bonus": "ruby",
    "points": 3,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 6,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-01",
    "tier": 3,
    "bonus": "onyx",
    "points": 3,
    "cost": {
      "emerald": 5,
      "sapphire": 3,
      "ruby": 3,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "t3-02",
    "tier": 3,
    "bonus": "onyx",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 7,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-03",
    "tier": 3,
    "bonus": "onyx",
    "points": 4,
    "cost": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 6,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t3-04",
    "tier": 3,
    "bonus": "onyx",
    "points": 5,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 7,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t3-05",
    "tier": 3,
    "bonus": "sapphire",
    "points": 3,
    "cost": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 3,
      "onyx": 5
    }
  },
  {
    "id": "t3-06",
    "tier": 3,
    "bonus": "sapphire",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 7,
      "onyx": 0
    }
  },
  {
    "id": "t3-07",
    "tier": 3,
    "bonus": "sapphire",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 6,
      "onyx": 3
    }
  },
  {
    "id": "t3-08",
    "tier": 3,
    "bonus": "sapphire",
    "points": 5,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 7,
      "onyx": 0
    }
  },
  {
    "id": "t3-09",
    "tier": 3,
    "bonus": "diamond",
    "points": 3,
    "cost": {
      "emerald": 3,
      "sapphire": 3,
      "ruby": 5,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "t3-10",
    "tier": 3,
    "bonus": "diamond",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 7
    }
  },
  {
    "id": "t3-11",
    "tier": 3,
    "bonus": "diamond",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 3,
      "onyx": 6
    }
  },
  {
    "id": "t3-12",
    "tier": 3,
    "bonus": "diamond",
    "points": 5,
    "cost": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 3,
      "onyx": 7
    }
  },
  {
    "id": "t3-13",
    "tier": 3,
    "bonus": "emerald",
    "points": 3,
    "cost": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 3,
      "diamond": 5,
      "onyx": 3
    }
  },
  {
    "id": "t3-14",
    "tier": 3,
    "bonus": "emerald",
    "points": 4,
    "cost": {
      "emerald": 0,
      "sapphire": 7,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-15",
    "tier": 3,
    "bonus": "emerald",
    "points": 4,
    "cost": {
      "emerald": 3,
      "sapphire": 6,
      "ruby": 0,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "t3-16",
    "tier": 3,
    "bonus": "emerald",
    "points": 5,
    "cost": {
      "emerald": 3,
      "sapphire": 7,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-17",
    "tier": 3,
    "bonus": "ruby",
    "points": 3,
    "cost": {
      "emerald": 3,
      "sapphire": 5,
      "ruby": 0,
      "diamond": 3,
      "onyx": 3
    }
  },
  {
    "id": "t3-18",
    "tier": 3,
    "bonus": "ruby",
    "points": 4,
    "cost": {
      "emerald": 7,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-19",
    "tier": 3,
    "bonus": "ruby",
    "points": 4,
    "cost": {
      "emerald": 6,
      "sapphire": 3,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "t3-20",
    "tier": 3,
    "bonus": "ruby",
    "points": 5,
    "cost": {
      "emerald": 7,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  }
];

export const ALL_NOBLES: Noble[] = [
  {
    "id": "noble-01",
    "points": 3,
    "requirement": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 4,
      "diamond": 0,
      "onyx": 4
    }
  },
  {
    "id": "noble-02",
    "points": 3,
    "requirement": {
      "emerald": 0,
      "sapphire": 4,
      "ruby": 0,
      "diamond": 4,
      "onyx": 0
    }
  },
  {
    "id": "noble-03",
    "points": 3,
    "requirement": {
      "emerald": 4,
      "sapphire": 4,
      "ruby": 0,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "noble-04",
    "points": 3,
    "requirement": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 4,
      "diamond": 4,
      "onyx": 0
    }
  },
  {
    "id": "noble-05",
    "points": 3,
    "requirement": {
      "emerald": 4,
      "sapphire": 0,
      "ruby": 0,
      "diamond": 0,
      "onyx": 4
    }
  },
  {
    "id": "noble-06",
    "points": 3,
    "requirement": {
      "emerald": 3,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 3,
      "onyx": 0
    }
  },
  {
    "id": "noble-07",
    "points": 3,
    "requirement": {
      "emerald": 0,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 3,
      "onyx": 3
    }
  },
  {
    "id": "noble-08",
    "points": 3,
    "requirement": {
      "emerald": 3,
      "sapphire": 3,
      "ruby": 3,
      "diamond": 0,
      "onyx": 0
    }
  },
  {
    "id": "noble-09",
    "points": 3,
    "requirement": {
      "emerald": 3,
      "sapphire": 0,
      "ruby": 3,
      "diamond": 0,
      "onyx": 3
    }
  },
  {
    "id": "noble-10",
    "points": 3,
    "requirement": {
      "emerald": 0,
      "sapphire": 3,
      "ruby": 0,
      "diamond": 3,
      "onyx": 3
    }
  }
];
