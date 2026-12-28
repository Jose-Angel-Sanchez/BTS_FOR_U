export interface BtsMemberProfile {
  id: string;
  label: string;
  photoTopic: string;
  searchTerms: string[];
  aliases: string[];
}

export const btsMemberProfiles: BtsMemberProfile[] = [
  { id: 'rm', label: 'RM', photoTopic: 'rm-bts', searchTerms: ['BTS RM', 'Kim Namjoon BTS', 'RM Bangtan'], aliases: ['kim namjoon', 'namjoon', 'rap monster'] },
  { id: 'jin', label: 'Jin', photoTopic: 'jin-bts', searchTerms: ['BTS Jin', 'Kim Seokjin BTS', 'Seokjin Bangtan'], aliases: ['kim seokjin', 'seokjin', 'world wide handsome'] },
  { id: 'suga', label: 'SUGA', photoTopic: 'suga-bts', searchTerms: ['BTS SUGA', 'Min Yoongi BTS', 'Agust D BTS'], aliases: ['min yoongi', 'yoongi', 'agust d', 'min suga'] },
  { id: 'j-hope', label: 'j-hope', photoTopic: 'j-hope-bts', searchTerms: ['BTS j-hope', 'Jung Hoseok BTS', 'Hoseok Bangtan'], aliases: ['jung hoseok', 'jung hoseok of bts', 'hoseok', 'j-hope', 'jhope'] },
  { id: 'jimin', label: 'Jimin', photoTopic: 'jimin-bts', searchTerms: ['BTS Jimin', 'Park Jimin BTS', 'Jimin Bangtan'], aliases: ['park jimin', 'park jimin of bts', 'jimin'] },
  { id: 'v', label: 'V', photoTopic: 'taehyung-bts', searchTerms: ['BTS V', 'Kim Taehyung BTS', 'Taehyung Bangtan'], aliases: ['kim taehyung', 'kim tae hyung', 'taehyung', 'v of bts'] },
  { id: 'jungkook', label: 'Jung Kook', photoTopic: 'jungkook-bts', searchTerms: ['BTS Jungkook', 'Jeon Jungkook BTS', 'Jungkook Bangtan'], aliases: ['jeon jungkook', 'jungkook', 'jung kook', 'jeon jungkook of bts'] },
];

export const btsGroupSearchTerms = ['BTS group', 'BTS members', '방탄소년단 BTS', 'BTS OT7'];
