import type { Metadata } from 'next';
import { AuthPage, type AuthProps } from '@/components/auth-page';

export const metadata: Metadata = { title: 'Crear cuenta' };

export default function Page(props: AuthProps) {
  return <AuthPage mode="registro" searchParams={props.searchParams} />;
}
