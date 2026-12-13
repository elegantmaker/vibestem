import { PublicHeader } from '@/components/landing/PublicHeader';
import { PublicFooter } from '@/components/landing/PublicFooter';
import { ContactClient } from './ContactClient';

export default function ContactPage() {
  return (<><PublicHeader /><ContactClient /><PublicFooter /></>);
}