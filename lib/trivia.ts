import { type Random, shuffle } from '@/lib/random';

export interface Question {
  prompt: string;
  options: string[];
  answer: string;
  about?: string;
  secret?: boolean;
}

export interface MemberProfile {
  id: string;
  stageName: string;
  fullName: string;
  hometown: string;
  instagram: string;
  bt21: string;
  line: 'rap' | 'vocal';
  soloRelease: string;
  birthYear: number;
  birthday: string;
}

export interface Song {
  title: string;
  year: number;
}

export const BTS_MEMBERS: MemberProfile[] = [
  { id: 'rm', stageName: 'RM', fullName: 'Kim Namjoon', hometown: 'Ilsan', instagram: 'rkive', bt21: 'KOYA', line: 'rap', soloRelease: 'Indigo', birthYear: 1994, birthday: '12 de septiembre' },
  { id: 'jin', stageName: 'Jin', fullName: 'Kim Seokjin', hometown: 'Anyang', instagram: 'jin', bt21: 'RJ', line: 'vocal', soloRelease: 'The Astronaut', birthYear: 1992, birthday: '4 de diciembre' },
  { id: 'suga', stageName: 'SUGA', fullName: 'Min Yoongi', hometown: 'Daegu', instagram: 'agustd', bt21: 'SHOOKY', line: 'rap', soloRelease: 'D-DAY', birthYear: 1993, birthday: '9 de marzo' },
  { id: 'j-hope', stageName: 'j-hope', fullName: 'Jung Hoseok', hometown: 'Gwangju', instagram: 'uarmyhope', bt21: 'MANG', line: 'rap', soloRelease: 'Jack In The Box', birthYear: 1994, birthday: '18 de febrero' },
  { id: 'jimin', stageName: 'Jimin', fullName: 'Park Jimin', hometown: 'Busan', instagram: 'j.m', bt21: 'CHIMMY', line: 'vocal', soloRelease: 'FACE', birthYear: 1995, birthday: '13 de octubre' },
  { id: 'v', stageName: 'V', fullName: 'Kim Taehyung', hometown: 'Daegu', instagram: 'thv', bt21: 'TATA', line: 'vocal', soloRelease: 'Layover', birthYear: 1995, birthday: '30 de diciembre' },
  { id: 'jungkook', stageName: 'Jung Kook', fullName: 'Jeon Jungkook', hometown: 'Busan', instagram: 'mnijungkook', bt21: 'COOKY', line: 'vocal', soloRelease: 'Golden', birthYear: 1997, birthday: '1 de septiembre' },
];

export const BTS_SONGS: Song[] = [
  { title: 'No More Dream', year: 2013 },
  { title: 'N.O', year: 2013 },
  { title: 'Boy In Luv', year: 2014 },
  { title: 'Danger', year: 2014 },
  { title: 'I NEED U', year: 2015 },
  { title: 'DOPE', year: 2015 },
  { title: 'RUN', year: 2015 },
  { title: 'FIRE', year: 2016 },
  { title: 'Blood Sweat & Tears', year: 2016 },
  { title: 'Spring Day', year: 2017 },
  { title: 'DNA', year: 2017 },
  { title: 'FAKE LOVE', year: 2018 },
  { title: 'IDOL', year: 2018 },
  { title: 'Boy With Luv', year: 2019 },
  { title: 'Black Swan', year: 2020 },
  { title: 'ON', year: 2020 },
  { title: 'Dynamite', year: 2020 },
  { title: 'Life Goes On', year: 2020 },
  { title: 'Butter', year: 2021 },
  { title: 'Permission to Dance', year: 2021 },
  { title: 'Yet To Come', year: 2022 },
  { title: 'Take Two', year: 2023 },
  { title: 'SWIM', year: 2026 },
];

const GROUP_QUESTIONS: Question[] = [
  { prompt: '¿En qué año debutó BTS?', answer: '2013', options: ['2011', '2012', '2013', '2015'] },
  { prompt: '¿Con qué canción debutó BTS?', answer: 'No More Dream', options: ['No More Dream', 'Boy In Luv', 'I NEED U', 'Danger'] },
  { prompt: '¿Cómo se llama el fandom de BTS?', answer: 'ARMY', options: ['MOA', 'ARMY', 'ENGENE', 'CARAT'] },
  { prompt: '¿Qué álbum antológico repasa la historia de BTS?', answer: 'Proof', options: ['BE', 'Proof', 'WINGS', 'ARIRANG'] },
  { prompt: '¿Qué frase en inglés adoptó BTS para su nombre en 2017?', answer: 'Beyond The Scene', options: ['Beyond The Story', 'Beyond The Scene', 'Behind The Sound', 'Born To Shine'] },
  { prompt: '¿Qué canción fue su primer número 1 en el Billboard Hot 100?', answer: 'Dynamite', options: ['Dynamite', 'Butter', 'DNA', 'Boy With Luv'] },
  { prompt: '¿Quién inventó la palabra «borahae»?', answer: 'V', options: ['V', 'Jimin', 'RM', 'Jin'], about: 'v', secret: true },
  { prompt: '¿Quién es el líder de BTS?', answer: 'RM', options: ['RM', 'Jin', 'SUGA', 'j-hope'], about: 'rm', secret: true },
  { prompt: '¿Cuál es la canción principal del álbum «ARIRANG»?', answer: 'SWIM', options: ['SWIM', 'FYA', 'Yet To Come', 'ON'] },
];

type Fact = keyof MemberProfile;

function whoHas(member: MemberProfile, fact: Fact, prompt: string, random: Random): Question {
  const others = BTS_MEMBERS.filter((other) => other[fact] !== member[fact]).map(({ stageName }) => stageName);
  return { prompt, about: member.id, secret: true, answer: member.stageName, options: shuffle([member.stageName, ...shuffle(others, random).slice(0, 3)], random) };
}

function whatIs(member: MemberProfile, fact: Fact, prompt: string, random: Random, format = (value: string) => value): Question {
  const answer = String(member[fact]);
  const others = [...new Set(BTS_MEMBERS.map((other) => String(other[fact])))].filter((value) => value !== answer);
  return { prompt, about: member.id, answer: format(answer), options: shuffle([answer, ...shuffle(others, random).slice(0, 3)], random).map(format) };
}

const MEMBER_QUESTIONS: Array<(member: MemberProfile, random: Random) => Question> = [
  (member, random) => whoHas(member, 'fullName', `¿Quién se llama ${member.fullName}?`, random),
  (member, random) => whoHas(member, 'bt21', `¿Quién creó a ${member.bt21}, de BT21?`, random),
  (member, random) => whoHas(member, 'birthYear', `¿Quién de ellos nació en ${member.birthYear}?`, random),
  (member, random) => whoHas(member, 'birthday', `¿Quién cumple años el ${member.birthday}?`, random),
  (member, random) => whoHas(member, 'soloRelease', `¿Quién lanzó «${member.soloRelease}» como solista?`, random),
  (member, random) => whatIs(member, 'hometown', `¿De qué ciudad es ${member.stageName}?`, random),
  (member, random) => whatIs(member, 'instagram', `¿Cuál es el Instagram de ${member.stageName}?`, random, (value) => `@${value}`),
];

export function buildTrivia(total = 10, random: Random = Math.random): Question[] {
  const group = shuffle(GROUP_QUESTIONS, random).slice(0, Math.ceil(total * 0.4)).map((question) => ({ ...question, options: shuffle(question.options, random) }));
  const members = shuffle(BTS_MEMBERS, random);
  const builders = shuffle(MEMBER_QUESTIONS, random);
  const personal = Array.from({ length: total - group.length }, (_, index) => builders[index % builders.length](members[index % members.length], random));
  return shuffle([...group, ...personal], random);
}

export const guessOptions = (memberId: string, random: Random = Math.random): string[] => {
  const others = shuffle(BTS_MEMBERS.filter(({ id }) => id !== memberId), random).slice(0, 3);
  return shuffle([...others.map(({ id }) => id), memberId], random);
};

export const memberName = (id: string): string => BTS_MEMBERS.find((member) => member.id === id)?.stageName ?? id;
