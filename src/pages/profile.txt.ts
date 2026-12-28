import { portfolio, services, skills } from '../data/portfolio';

export function GET() {
  const profile = [
    portfolio.name,
    portfolio.title,
    portfolio.location,
    portfolio.email,
    '',
    portfolio.bio,
    '',
    'FOCUS',
    ...services.map(({ title, detail }) => title + ': ' + detail),
    '',
    'SKILLS',
    ...skills.map(skill => '• ' + skill),
  ];
  return new Response(profile.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
