import prisma from '@/lib/prisma';

export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export interface PreviewImage {
  url: string;
  width: number | null;
  height: number | null;
}

export interface YearGroup {
  year: number;
  count: number;
  images: PreviewImage[];
}

export interface MonthGroup {
  month: number;
  name: string;
  count: number;
  images: PreviewImage[];
}

export interface DayGroup {
  day: number;
  weekday: string;
  count: number;
  images: PreviewImage[];
}

export interface GalleryMemory {
  id: string;
  imageUrl: string;
  caption: string | null;
  width: number | null;
  height: number | null;
}

export function isValidYear(value: string): boolean {
  if (!/^\d{4}$/.test(value)) return false;
  const year = Number(value);
  return year >= 1900 && year <= 2999;
}

export function parseMonth(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) return null;
  const month = Number(value);
  return month >= 1 && month <= 12 ? month : null;
}

export function parseDay(year: number, month: number, value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) return null;
  const day = Number(value);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return day;
}

export function monthSlug(month: number): string {
  return String(month).padStart(2, '0');
}

export function daySlug(day: number): string {
  return String(day).padStart(2, '0');
}

export function dateKey(year: number, month: number, day: number): string {
  return `${year}-${monthSlug(month)}-${daySlug(day)}`;
}

export function weekdayName(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('id-ID', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

export function formatLongDate(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function pushImage(images: PreviewImage[], image: PreviewImage): PreviewImage[] {
  const next = [...images, image];
  return next.length > 3 ? next.slice(-3) : next;
}

export async function getYearGroups(userId: string): Promise<YearGroup[]> {
  const memories = await prisma.memory.findMany({
    where: { userId },
    orderBy: { date: 'asc' },
    select: { date: true, imageUrl: true, width: true, height: true },
  });

  const groups = new Map<number, YearGroup>();
  for (const memory of memories) {
    const year = memory.date.getUTCFullYear();
    const group = groups.get(year) ?? { year, count: 0, images: [] };
    group.count += 1;
    group.images = pushImage(group.images, {
      url: memory.imageUrl,
      width: memory.width,
      height: memory.height,
    });
    groups.set(year, group);
  }

  return [...groups.values()].sort((a, b) => b.year - a.year);
}

export async function getMonthGroups(
  userId: string,
  year: number
): Promise<MonthGroup[]> {
  const memories = await prisma.memory.findMany({
    where: {
      userId,
      date: {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1)),
      },
    },
    orderBy: { date: 'asc' },
    select: { date: true, imageUrl: true, width: true, height: true },
  });

  const groups = new Map<number, MonthGroup>();
  for (const memory of memories) {
    const month = memory.date.getUTCMonth() + 1;
    const group =
      groups.get(month) ?? {
        month,
        name: MONTH_NAMES[month - 1],
        count: 0,
        images: [],
      };
    group.count += 1;
    group.images = pushImage(group.images, {
      url: memory.imageUrl,
      width: memory.width,
      height: memory.height,
    });
    groups.set(month, group);
  }

  return [...groups.values()].sort((a, b) => a.month - b.month);
}

export async function getDayGroups(
  userId: string,
  year: number,
  month: number
): Promise<DayGroup[]> {
  const memories = await prisma.memory.findMany({
    where: {
      userId,
      date: {
        gte: new Date(Date.UTC(year, month - 1, 1)),
        lt: new Date(Date.UTC(year, month, 1)),
      },
    },
    orderBy: { date: 'asc' },
    select: { date: true, imageUrl: true, width: true, height: true },
  });

  const groups = new Map<number, DayGroup>();
  for (const memory of memories) {
    const day = memory.date.getUTCDate();
    const group =
      groups.get(day) ?? {
        day,
        weekday: weekdayName(year, month, day),
        count: 0,
        images: [],
      };
    group.count += 1;
    group.images = pushImage(group.images, {
      url: memory.imageUrl,
      width: memory.width,
      height: memory.height,
    });
    groups.set(day, group);
  }

  return [...groups.values()].sort((a, b) => a.day - b.day);
}

export async function getDayMemories(
  userId: string,
  year: number,
  month: number,
  day: number
): Promise<GalleryMemory[]> {
  const memories = await prisma.memory.findMany({
    where: {
      userId,
      date: {
        gte: new Date(Date.UTC(year, month - 1, day)),
        lt: new Date(Date.UTC(year, month - 1, day + 1)),
      },
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      imageUrl: true,
      caption: true,
      width: true,
      height: true,
    },
  });

  return memories;
}

export async function canViewJournal(
  viewerId: string,
  targetId: string
): Promise<boolean> {
  if (viewerId === targetId) return true;
  const friendship = await prisma.friendship.findFirst({
    where: { userId: viewerId, friendId: targetId },
    select: { id: true },
  });
  return !!friendship;
}
