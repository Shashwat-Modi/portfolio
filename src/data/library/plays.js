// Plays I've seen. Only what has been written down is filed: no venues, dates or
// ratings are filled in on guesswork. `review` is verbatim Markdown, shown in full.
// `photo` is the production's advertisement image, saved locally under /images/plays/.

/**
 * @typedef {Object} Play
 * @property {string} slug
 * @property {string} title
 * @property {string} [writer]
 * @property {string} [director]
 * @property {string[]} [cast]
 * @property {string} [photo]    local path to the production's advertisement image
 * @property {string} [review]   Markdown, verbatim
 */

/** @type {Play[]} */
export const PLAYS = [
  {
    slug: "broken-images",
    title: "Broken Images",
    writer: "Girish Karnad",
    director: "Alyque Padamsee",
    cast: ["Shabana Azmi"],
    photo: "/images/plays/broken-images.jpg",
    review: `With an abrupt opening where Shabana Azmi's persona and stage presence instantly grab your attention as she sits behind a desk on stage right, Broken Images is a wonderfully written and executed one-woman play. Admittedly, the second half of the introduction is a little slow, but once the image begins to get coloured in, it is near impossible to lose focus even for a second. The ending is especially commendable in today's era of overextended storytelling and anticlimactic conclusions. It uses the play's momentum to cut off at the exact right moment, allowing the audience to ponder and contemplate further if they wish, or simply leave the room having experienced a refreshing evening of theatre.

The play revolves around Manjula Sharma (Shabana Azmi), a modest Hindi short story writer and English professor who unexpectedly publishes a bestselling English novel. She arrives at a television studio to record a promotional speech for her book. Once the recording ends, however, her own pre-recorded image on the studio's TV screen refuses to turn off and begins a relentless psychological interrogation of the woman standing before it, forcing a tense tussle between Manjula and what could either be her late sister Maalini, or her own conscience.

Note: Spoilers ahead.

Manjula values her home, choosing to stay in Kamalanagar over Gurgaon. It wasn't that she despised the Gurgaon house or that it reminded her of the parental love she never received; rather, it was simply too big for her to maintain. As a professor of English and a Hindi short story writer, she was never particularly successful - though you wouldn't describe her as the most ambitious of people either. She was also an image conscious woman, not vain, but full of self pride without any remarkable achievements to justify it, which was clearly a small thorn in her side. Safe to say, she was a woman who had made the most of her life and settled with a good, undeniably loyal man, yet remained quietly unfulfilled.

On the other hand, we have Maalini - self taught, intelligent, beautiful, yet physically crippled. She had all the love and attention of her parents - the "pampered" younger sister, if you could call her upbringing that - and all she wanted was an honest intellectual connection. Pramod stepped in to fill that void, having missed that very same connection with Manjula. Writing the novel was a tactical masterstroke. Maalini proved everything she needed to prove to her sister in one simple act. As an appreciator of literature, Manjula could never destroy the manuscript, yet publishing it posthumously under Maalini's name would ruin her own carefully guarded image, something she could not stomach. Thus began the roundabout stories of emails and the jumbled chronology of events that the play deliberately leaves unresolved.

Pramod - the true and only victim, in my opinion - is depicted as a simple, conscientious, and adept man whose affection and attention went unrequited by the woman he was loyal to. Loyal, but not devoted, he found other avenues to compensate for that lost value. When I paint Pramod as the victim, I in no way approve of his actions. His situation is worthy of sympathy, yet without a clearer picture of the full truth, it is difficult to justify some of his choices.

The real takeaway for me comes down to what aspects of a relationship we value most: is it being an attentive listener, or a loyal provider? Pramod effectively fractured those two roles between the sisters, giving Manjula the quiet stability of a loyal husband while reserving his intellectual presence and devotion for Maalini. In doing so, the play leaves you questioning where the real betrayal lies, in the physical or emotional affair, or in the slow, everyday neglect that preceded it.

That, to me, is the most beautiful aspect of Broken Images. It gives you just enough to want more, without ever feeling incomplete. The picture has been pieced together - and quite beautifully so - yet there is far more to it than meets the eye. Perhaps that is the remarkably surprising elegance of this "broken image". If you try to fill in the cracks, you lose the pieces you had, and if you just look at the pieces, the cracks seem to widen into chasms.`,
  },
  {
    slug: "patra-patri",
    title: "Patra-Patri",
    writer: "Dilip Prabhavalkar",
    director: "Vijay Kenkre",
    cast: ["Dilip Prabhavalkar", "Vijay Kenkre"],
    photo: "/images/plays/patra-patri.jpg",
    review: `In a world riddled with uncertainties, ulterior motives, and Machiavellian tendencies, Patra-Patri is a fantastically written and even better executed display of innocent friendship. Adapted from Dilip Prabhavalkar’s own book and staged as a blend of dramatized reading (abhivachan) and live performance, it follows Tatyasaheb (Dilip Prabhavalkar) and Madhavrao (Vijay Kenkre) as they live their lives to the absolute fullest. The story begins simply enough. On a long flight to Paris, a bored Tatyasaheb decides to write a handwritten letter to his old friend back in Mumbai. What follows is a charming, witty correspondence between two ageing friends journeying through the changing times of their everyday lives.

What stands out to you immediately is how the set is designed. The stage is split into Tatyasaheb’s and Madhavrao’s respective geographies using lighting setups rather than literal walls. Their only interaction is through the letters they write, and they tell us their stories simply by reading them aloud, never once making eye contact or looking at each other. To emote and express with such impeccable timing, eliciting constant laughs and chuckles purely through dramatic modulation with no other assistance, is a rare feat, and a refreshing take on storytelling.

It is worth pausing to appreciate how difficult that actually is. In a movie or a conventional play, actors react to their co-performers’ dialogues and actions after they transpire. That is not the case here. Both characters are reading a letter in real time. Their reactions have to be instantaneous, mid-sentence, and humanly spontaneous rather than prepared or over-dramatic. It feels a lot like smiling at a heartfelt text from a loved one, or quietly "aww-ing" at a cute baby on an Instagram reel.

Then there is the humour, drawn effortlessly from a mundane, everyday storyline. There is no complicated plot twist. No societal construct is being challenged, and nothing is political or controversial. It is simply the everyday musings of two senior citizens navigating their golden innings. Even though the play is peppered with punchlines and jokes, it runs at an appropriately sedate pace, far removed from today's four-second hooks and engagement-driven vertical content. It is a gentle reminder to slow down occasionally, to "stand and stare," if I may quote W. H. Davies, while still keeping the hustle alive, just as Tatyasaheb does by kickstarting an acting career in his sixties.

At the very heart of it all is the title itself: Patra-Patri, or letter correspondence. Both Tatyasaheb and Madhavrao are educated and well-versed in WhatsApp, SMS, and email. So why choose letters? The reason isn't particularly profound, just a funny quirk. On that flight to Paris, writing from 10,000 feet about the events at the airport simply excited Tatyasaheb. Yet it was Madhavrao’s reply that truly struck a chord. The internet, he pointed out, was always there to tell Tatyasaheb about the goings-on of the world and the country. However, who would keep him updated on the latest from the pensioners’ club? Where else would he find the gossip from the morning walk gang? That is what those letters were for.

Think about where we are today. We routinely scatter a single piece of information across five different text bubbles. Now look at where we came from: a time when every character on a telegram was calculated to minimize costs, and letter writing was an activity with dedicated time set aside for it. Whether the letter was long or the telegram was short, both carried human effort. Effort that feels increasingly scarce today. Are we still thoughtful every time we communicate? With better technology, you would expect us to be closer together, with a more diverse and close-knit social circle. We fire off messages in seconds, rarely pausing to read what we send or receive a second time. Somewhere along the way, we stopped treating our words with care. Why is it that only students submitting essays seem to know the value of each word?

To leave you with a happier thought, when did you last act on a silly quirk like Tatyasaheb’s? I’m not asking you to pick up a quill and parchment. Adopt Tatyasaheb’s “vibe” and the next time you write an email to your team (or if you’re brave, your boss), try signing off with "Yours sleepily" or "Yours hungrily." Force a smile, even on the most stressful of days. Who knows, the task ahead might just seem a little simpler.`,
  },
];

export const getPlay = (slug) => PLAYS.find((p) => p.slug === slug) ?? null;
