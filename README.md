Last.fm Audio API

Available endpoints:

audio:

/audio?q=numb&artist=linkin park&limit=30

Return track info + Deezer MP3 preview

search:

/search?type=track&q=numb&limit=30&page=1

type = track | album | artist

Example

/audio?q=numb&artist=linkin park&limit=30

/search?type=album&q=meteora&limit=30&page=1

====================

Install
1. Copy Paste worker.js
2. Add Variables and Secrets

Type: Plaintext

Variable Name:	USER

Value: (LAST-FM USER NAME)

Type: Secrets

Variable Name: KEY

Value: (LAST-FM API KEY)

here -> https://www.last.fm/api
