import type { ReactNode } from 'react';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import JournalHeader from '@/components/JournalHeader';
import MonthView from '@/components/journal/MonthView';
import DayView from '@/components/journal/DayView';
import GalleryView from '@/components/journal/GalleryView';
import AccessDenied from '@/components/journal/AccessDenied';
import { canViewJournal, isValidYear, parseDay, parseMonth } from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

export const dynamic = 'force-dynamic';

export default async function FriendJournalCatchAllPage({
  params,
}: {
  params: Promise<{ id: string; slug?: string[] }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id: friendId, slug } = await params;
  if (!slug || slug.length === 0) redirect(`/user/${friendId}`);
  if (slug.length > 3) notFound();

  const friend = await prisma.user.findUnique({
    where: { id: friendId },
    select: { id: true, name: true },
  });
  if (!friend) notFound();

  const allowed = await canViewJournal(session.user.id, friendId);
  const isOwner = friendId === session.user.id;

  let content: ReactNode;

  if (!allowed) {
    content = <AccessDenied />;
  } else {
    const [yearRaw, monthRaw, dayRaw] = slug;
    if (!isValidYear(yearRaw)) notFound();
    const year = Number(yearRaw);
    const base = {
      userId: friendId,
      basePath: `/user/${friendId}/journal`,
      rootHref: `/user/${friendId}`,
      rootLabel: 'Album',
    };

    if (slug.length === 1) {
      content = <MonthView {...base} year={year} />;
    } else {
      const month = parseMonth(monthRaw);
      if (month === null) notFound();

      if (slug.length === 2) {
        content = <DayView {...base} year={year} month={month} />;
      } else {
        const day = parseDay(year, month, dayRaw);
        if (day === null) notFound();
        content = (
          <GalleryView
            {...base}
            year={year}
            month={month}
            day={day}
            allowEdit={isOwner}
          />
        );
      }
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <JournalHeader
          userName={session.user.name}
          backHref="/social"
          backLabel="← Sosial"
        />
        {content}
      </div>
    </main>
  );
}
