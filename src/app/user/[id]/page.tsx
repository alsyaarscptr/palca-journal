import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { notFound, redirect } from 'next/navigation';
import JournalHeader from '@/components/JournalHeader';
import YearView from '@/components/journal/YearView';
import AccessDenied from '@/components/journal/AccessDenied';
import { canViewJournal } from '@/lib/journal';
import styles from '@/app/journal/journal.module.css';

export const dynamic = 'force-dynamic';

export default async function FriendJournalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const { id: friendId } = await params;
  const friend = await prisma.user.findUnique({
    where: { id: friendId },
    select: { id: true, name: true },
  });
  if (!friend) notFound();

  const allowed = await canViewJournal(session.user.id, friendId);
  const isOwner = friendId === session.user.id;

  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <JournalHeader
          userName={session.user.name}
          backHref="/social"
          backLabel="← Sosial"
        />

        {allowed ? (
          <YearView
            userId={friendId}
            basePath={`/user/${friendId}/journal`}
            heading={
              isOwner ? 'Jurnal Kenangan' : `Jurnal ${friend.name ?? 'Teman'}`
            }
            allowUpload={isOwner}
          />
        ) : (
          <AccessDenied />
        )}
      </div>
    </main>
  );
}
