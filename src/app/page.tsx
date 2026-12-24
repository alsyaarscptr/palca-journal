import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import JournalHeader from '@/components/JournalHeader';
import YearView from '@/components/journal/YearView';
import styles from '@/app/journal/journal.module.css';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <JournalHeader userName={session.user.name} />
        <YearView userId={session.user.id} basePath="/journal" allowUpload />
      </div>
    </main>
  );
}
