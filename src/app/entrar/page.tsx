import type { Metadata } from 'next';
import { AuthPage, type AuthProps } from '@/components/auth-page';

export const metadata: Metadata = { title: 'Entrar' };

export default function Page(props: AuthProps) {
  return <AuthPage mode="entrar" searchParams={props.searchParams} />;
}
