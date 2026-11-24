export const demoTracks = [
  { id: 'lampu-kota', title: 'Lampu Kota', artist: 'Unsaid Sessions', length: '0:14', tone: 'rose' },
  { id: 'hujan-di-jendela', title: 'Hujan di Jendela', artist: 'Unsaid Sessions', length: '0:16', tone: 'sky' },
  { id: 'pelan-pelan', title: 'Pelan-Pelan', artist: 'Unsaid Sessions', length: '0:12', tone: 'gold' },
] as const

export type Track = typeof demoTracks[number]

export function getTrack(id?: string) {
  return demoTracks.find(track => track.id === id)
}
