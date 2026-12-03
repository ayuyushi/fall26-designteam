import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProfile } from '@/services/user';
import { getAuthorNotes } from '@/services/note-data';
import NotesList from '@/components/notes-list';
import type NoteSpecific from '@/types/note-specific';
import Header from '@/components/header'

type NotePageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserPage({ params }: NotePageProps) {
  const { id: userId } = await params;

  const [
    { data: user, error: userError },
    { data: notes, error: noteError }
  ] = await Promise.all([
    getProfile(userId),
    getAuthorNotes(userId)
  ]);

  if (userError) {
    console.error('Failed to load user:', userError);
    throw new Error('Failed to load user.');
  }
  if (noteError) {
    console.error('Failed to load notes:', noteError);
  }
  if (!user) {
    notFound();
  }

  return (
    <main className="site-page">
      <Header visibility='all' current='/user'/>
      <div className=" site-content">
        <section className="note-list-card">
            <h2>Bio:</h2>
            <p>{user.bio}</p>
        </section>
        
        <section className="note-detail-content">
            <h2>Check out their other notes!</h2>
            <Link className="note-back-link" href="/notes">← Back to notes</Link>
            <NotesList notes={notes ? notes as NoteSpecific[] : []}/>
        </section>
      </div>
    </main>
  );
}