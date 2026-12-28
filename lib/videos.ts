export interface Video {
  id: string;
  title: string;
  year?: number;
  playlist?: string;
}

export const FEATURED_VIDEOS: Video[] = [
  { id: 'QWDayFgPDjQ', title: 'FYA' },
  { id: 'gdZLi9oWNZg', title: 'Radio BTS, reproducción continua', playlist: 'RDEMI0V0e34vA6znf4KLMCIbbQ' },
];

export const VIDEO_CATALOG: Video[] = [
  { id: 'kXpOEzNZ8hQ', title: 'Yet To Come', year: 2022 },
  { id: 'CuklIb9d3fI', title: 'Permission to Dance', year: 2021 },
  { id: 'WMweEpGlu_U', title: 'Butter', year: 2021 },
  { id: 'gdZLi9oWNZg', title: 'Dynamite', year: 2020 },
  { id: '0lapF4DQPKM', title: 'Black Swan', year: 2020 },
  { id: 'gwMa6gpoE9I', title: 'ON', year: 2020 },
  { id: 'XsX3ATc3FbA', title: 'Boy With Luv', year: 2019 },
  { id: 'pBuZEGYXA6E', title: 'IDOL', year: 2018 },
  { id: '7C2z4GqqS5E', title: 'FAKE LOVE', year: 2018 },
  { id: 'MBdVXkSdbc8', title: 'DNA', year: 2017 },
  { id: 'kTlv5_Bs8aw', title: 'MIC Drop', year: 2017 },
  { id: 'xEeFrLSkMm8', title: 'Spring Day', year: 2017 },
  { id: 'hmE9f-TEutc', title: 'Blood Sweat & Tears', year: 2016 },
  { id: 'ALj5MKjy2BU', title: 'FIRE', year: 2016 },
  { id: 'BVwAVbKYYeM', title: 'DOPE', year: 2015 },
];

export const embedUrl = ({ id, playlist }: Video): string => {
  const params = new URLSearchParams({ enablejsapi: '1', autoplay: '1', rel: '0', ...(playlist ? { list: playlist } : {}) });
  return `https://www.youtube-nocookie.com/embed/${playlist ? 'videoseries' : id}?${params}`;
};
