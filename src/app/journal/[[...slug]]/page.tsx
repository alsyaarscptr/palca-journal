import type { ReactNode } from 'react';
import { auth } from '@/auth';
import { notFound, redirect } from 'next/navigation';
import JournalHeader from '@/components/JournalHeader';
import MonthView from '@/components/journal/MonthView';
import DayView from '@/components/journal/DayView';
import GalleryView from '@/components/journal/GalleryView';
import { isValidYear, parseDay, parseMonth } from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

export const dynamic = 'force-dynamic';

export default async function JournalPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { slug } = await params;
  if (!slug || slug.length === 0) redirect('/');
  if (slug.length > 3) notFound();

  const [yearRaw, monthRaw, dayRaw] = slug;
  if (!isValidYear(yearRaw)) notFound();
  const year = Number(yearRaw);

  const base = {
    userId: session.user.id,
    basePath: '/journal',
    rootHref: '/',
    rootLabel: 'Album',
  };

  let content: ReactNode;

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
          allowEdit
        />
      );
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <JournalHeader userName={session.user.name} />
        {content}
      </div>
    </main>
  );
}
