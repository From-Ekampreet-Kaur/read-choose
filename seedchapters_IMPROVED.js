require('dotenv').config();
const mongoose = require('mongoose');
const Chapter = require('./model/chapters');

// Chapter data
const chapters = [
    {
        chapterId: 1,
        title: 'Chapter 1: The Red Moon Rises',
        text: [
            'The town of Devgarh lay silent beneath the crimson sky, as if the air itself had chosen to hold its breath. The rare Khooni Chaand hung over the valley like a wound that refused to close, staining rooftops, streets, and temple spires with rust-colored light. Every shadow looked deeper than it should, and familiar places seemed rearranged by a patient, invisible hand.',
            'Most students at St. Vincent\'s College mocked the old stories about the red moon, stories of erased names, broken loyalties, and families that woke up unable to remember their dead. Ishaan had mocked them too once, until his grandfather spoke to him in a voice meant for warnings, not legends. "On this night," the old man said, "the moon does not summon ghosts. It judges choices."',
            'By midnight the campus festival collapsed into sudden quiet. Ishaan followed an instinct he could not explain to the abandoned amphitheater and found Arjun inside a ring of dying candles, a precise wound in his chest, blood in the stone cracks, and his own name written nearby in shaking strokes. The message was clear: he had been chosen to remember.'
        ],
        choices: [
            { text: 'Pursue the fading footsteps into the pine forest behind campus before the watcher vanishes into the service trail.', next: 2, addCondition: 'Chased Footprints' },
            { text: 'Stay at the amphitheater, secure the scene, and examine blood patterns, wax drips, and Arjun\'s body for immediate clues.', next: 3, addCondition: 'Inspected Scene' },
            { text: 'Head to the old college library archives to verify whether the red moon legends mention erased victims and written names.', next: 4, addCondition: 'Sought Archives' }
        ],
        difficulty: 'normal',
        readCount: 0
    },
    {
        chapterId: 2,
        title: 'Chapter 2: Into the Forest',
        text: [
            'The forest swallowed moonlight in torn strips, turning jogging routes into a maze of roots, wet stone, and breathless silence. Ishaan moved fast, stumbling over exposed roots while temple bells rang out of sequence somewhere beyond the trees. Each sound felt intentional, as if someone ahead was pacing him and deciding how close to let him come.',
            'At a fork near an old banyan, fresh boot marks crossed older ritual carvings cut into bark. A long-coat silhouette flashed between trunks and disappeared toward the service road. The ground held cigarette ash, two different shoe sizes, and tire drag near a drainage path, suggesting this was not one killer improvising, but a practiced route used more than once.',
            'When Ishaan called out, only the wind answered, pushing cold air through the trees like whispered speech. He had seconds to decide whether to chase movement, decode signs, or trust someone else before the trail cooled.'
        ],
        choices: [
            { text: 'Commit to the chase and follow the silhouette toward the service road, even if it leads beyond campus limits.', next: 5, addCondition: 'Saw Silhouette' },
            { text: 'Pause to study the tree carvings and track marks, then map symbol locations before they are trampled or washed out.', next: 6, addCondition: 'Marked Symbol' },
            { text: 'Call Kabir and ask him to meet at the old bridge immediately, sharing only enough to test whether he is hiding something.', next: 7, addCondition: 'Trusted Kabir' }
        ],
        difficulty: 'normal',
        readCount: 0
    },
    {
        chapterId: 3,
        title: 'Chapter 3: The Candle Circle',
        text: [
            'Up close, the amphitheater scene looked arranged with unsettling care. The candles were evenly spaced, most of the blood flowed in a single direction, and no signs of struggle marked the outer steps. Arjun\'s expression was not confusion but recognition, as if he knew exactly who stepped into that candlelight before the strike came.',
            'The wound was narrow and exact, consistent with training rather than rage. Ishaan photographed wax pools, footprint edges, and smear lines before touching anything. Near Arjun\'s hand he found a torn dark fabric strip with silver stitching, carrying the smell of smoke and machine oil, likely from a costly coat used by someone accustomed to controlled movement.',
            'In the upper rows, a cheap matchbox from a tea stall and a half-burned receipt from the college foundation office suggested witness and patron crossed in one place tonight. The scene was no impulsive crime. It was an operation.'
        ],
        choices: [
            { text: 'Take the fiber sample and photos to Hari the journalist so an outside witness can preserve evidence if campus systems are compromised.', next: 6, addCondition: 'Collected Fiber' },
            { text: 'Go straight to the security office and demand archived CCTV from campus entrances, loading bays, and amphitheater lanes.', next: 5, addCondition: 'Requested CCTV' },
            { text: 'Stay off official channels, hide the clue, and question late-night vendors quietly for unfamiliar vehicles and faces.', next: 7, addCondition: 'Interviewed Vendors' }
        ],
        difficulty: 'normal',
        readCount: 0
    },
    {
        chapterId: 4,
        title: 'Chapter 4: Archive of the Forgotten',
        text: [
            'The college archives were colder than the night outside, with dehumidifier hum masking distant thunder. Ishaan found restricted boxes cataloged under cultural studies, then discovered records quietly reclassified into foundation finance folders. Names of missing students appeared in both lists, along with maintenance invoices from the dates those students disappeared.',
            'A handwritten margin note in an old registrar ledger repeated a circle split by three vertical cuts. The same sign from campus stories now appeared beside donation transfers approved by Professor Mehra and three trustees whose signatures recurred whenever surveillance records were marked corrupted or unavailable.',
            'In a locked drawer, Ishaan uncovered a chapel map and a roster of staff with access to service corridors under the amphitheater. Whoever designed tonight\'s route knew both ritual stories and institutional logistics.'
        ],
        choices: [
            { text: 'Decode the manuscript symbols and cross-match them with donor ledgers to build a financial motive tied to the ritual mark.', next: 8, addCondition: 'Decoded Manuscript' },
            { text: 'Track Mehra\'s movement logs and key-card entries to identify where he was during the hour Arjun was killed.', next: 5, addCondition: 'Tracked Mehra' },
            { text: 'Visit the chapel basement memory wall and inspect hidden lockers marked in the same three-cut symbol.', next: 6, addCondition: 'Found Memory Wall' }
        ],
        difficulty: 'normal',
        readCount: 0
    },
    {
        chapterId: 5,
        title: 'Chapter 5: The Missing Footage',
        text: [
            'The security control room smelled of stale coffee and warm circuitry. Thirty-two camera feeds were listed, but only twenty-seven contained data for the hour of Arjun\'s death. The five missing channels covered exactly the amphitheater approaches, service gate, and old utility road where black tire marks had been seen.',
            'A junior technician quietly admitted the deletions were not random corruption. Someone with admin privilege pushed a rollback command and overwrote mirrored backups within nine minutes. He recovered one fragmented frame: a long coat, a reflective wristwatch, and a second shadow carrying a hard case toward an unmarked van.',
            'The frame gave Ishaan leverage and risk in equal measure. If he leaked it too early, the network would bury the rest. If he sat on it too long, witnesses could disappear.'
        ],
        choices: [
            { text: 'Leak the recovered frame to Hari and force public pressure before the deletion team can sanitize every remaining trace.', next: 9, addCondition: 'Leaked Clip' },
            { text: 'Follow the partial license clue to a riverside warehouse tied to maintenance contracts and off-book transport logs.', next: 8, addCondition: 'Tracked Plate' },
            { text: 'Keep the footage secret for now and prepare a controlled sting at the alumni hall where Mehra appears tonight.', next: 10, addCondition: 'Prepared Trap' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 6,
        title: 'Chapter 6: Symbols and Witnesses',
        text: [
            'Tracing symbols through campus maintenance maps led Ishaan to a narrow chain of connected spaces: the chapel basement, a sealed records room, and a disused foundation office near the civil block. In each location he found the same three-cut mark placed where cameras had blind spots.',
            'Leela, a courier rumored to work for private clients with old money, finally agreed to speak after Ishaan showed her the torn fabric crest and timestamped frame. She did not confess murder, but she admitted carrying sealed envelopes between Mehra and trustees on nights matching ledger anomalies, including one marked with Arjun\'s initials.',
            'With testimony forming, Ishaan faced a strategy split: build an evidence packet slowly, raid the money trail directly, or return to the suspected command site and force a confrontation before the network reset.'
        ],
        choices: [
            { text: 'Convince Leela to give a formal statement and start building a protected witness chain that can survive institutional pressure.', next: 9, addCondition: 'Leela Testimony' },
            { text: 'Infiltrate the foundation finance office and extract the transfer ledger linking symbolic events to payment schedules.', next: 8, addCondition: 'Stole Ledger' },
            { text: 'Return to the hidden mansion route with your current clues and attempt to identify the coordinator before dawn.', next: 10, addCondition: 'Returned Prepared' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 7,
        title: 'Chapter 7: Kabir\'s Fracture',
        text: [
            'Kabir met Ishaan near the old bridge with rainwater dripping from his jacket and panic barely hidden beneath forced composure. He denied everything at first, then broke when shown the receipt fragment and archive names, admitting he had seen Arjun argue with Mehra about a ledger and a memory trial no one was supposed to document.',
            'Kabir claimed he tried to warn Arjun but was threatened with fabricated misconduct files and expulsion. He knew two routes into restricted rooms and one backup stash under the chapel lockers, but he refused to move without assurance Ishaan was not walking into a setup crafted to isolate him.',
            'Trusting Kabir could accelerate the investigation or expose every remaining lead. Distrusting him might preserve control but lose access to hidden evidence.'
        ],
        choices: [
            { text: 'Believe Kabir and form a cautious partnership, using his access knowledge while verifying every claim against physical evidence.', next: 8, addCondition: 'Allied Kabir' },
            { text: 'Pretend to trust Kabir but tail him afterward to discover who he reports to and whether he is feeding your moves upstream.', next: 10, addCondition: 'Doubted Kabir' },
            { text: 'Cut ties and proceed alone, prioritizing speed and secrecy over uncertain alliances that could collapse under pressure.', next: 9, addCondition: 'Went Solo' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 8,
        title: 'Chapter 8: The Paper Trail Beneath the City',
        text: [
            'By dawn, Ishaan had assembled fragments into a rough timeline: donation spikes, erased footage, service-road movements, and symbol-marked nights. The pattern showed intent and repetition, not coincidence. Every major anomaly mapped back to three names, one account cluster, and two locations used as transfer points.',
            'The stolen ledger pages contained references to consulting fees that mirrored the dates of missing surveillance blocks. Attached initials matched trustees already present in archive anomalies. For the first time, Ishaan had evidence that could survive cross-checking if packaged correctly.',
            'But evidence alone was not enough. He needed either legal force, public pressure, or a controlled operation to prevent another clean deletion.'
        ],
        choices: [
            { text: 'Build a full timeline packet combining finance records, witness notes, and route maps so no single deletion can erase the case.', next: 11, addCondition: 'Built Timeline' },
            { text: 'Bring the packet to the cybercrime unit and request protected chain-of-custody before any suspect is alerted.', next: 12, addCondition: 'Involved Police' },
            { text: 'Publish a limited anonymous leak to trigger panic among suspects and observe who moves to clean evidence first.', next: 10, addCondition: 'Anonymous Leak' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 9,
        title: 'Chapter 9: Witnesses Begin to Remember',
        text: [
            'As pressure mounted, people who once said they remembered nothing began recalling fragments: a long coat near the amphitheater, Arjun arguing in a corridor, a van idling near the service gate. Memory returned in broken pieces, but enough pieces could still form a structure that held in court and in public.',
            'Hari arranged private interviews and encrypted copies of statements while Ishaan coordinated locations to avoid witness overlap. Leela identified one courier route and one payment handoff site near the rail yard. The network was reacting now, not controlling tempo as cleanly as before.',
            'Ishaan could either formalize testimony, force a private confrontation, or chase the operational suspect likely handling movement and cleanup.'
        ],
        choices: [
            { text: 'Stage protected depositions with Hari and timestamp every witness statement with independent backups.', next: 11, addCondition: 'Secured Depositions' },
            { text: 'Confront Mehra in private with Leela present and force an off-record admission before filing formal charges.', next: 12, addCondition: 'Private Confrontation' },
            { text: 'Chase the second suspect to the rail yard to identify who handles transport and physical cleanup operations.', next: 10, addCondition: 'Chased Suspect' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 10,
        title: 'Chapter 10: Night of False Mirrors',
        text: [
            'Every move now produced a mirrored response. Anonymous leaks drew fake documents. Witness calls drew duplicate numbers. A decoy ledger appeared online with forged signatures within an hour of Ishaan\'s first public hint, proving the opposition had active monitoring and rapid fabrication capability.',
            'At the hidden mansion route, one room contained staged evidence meant to frame Kabir, while another held real transfer logs hidden in a furnace panel. At the alumni hall, Mehra gave a polished speech on ethics while two plainclothes watchers tracked exits and phone use from the back rows.',
            'Ishaan could run a disciplined sting, force a public reveal, or lose control in a violent impulse that would hand his enemies exactly what they wanted.'
        ],
        choices: [
            { text: 'Run a controlled sting with decoy documents and timed witness movement to expose who alters records in real time.', next: 11, addCondition: 'Ran Sting' },
            { text: 'Reveal the case publicly on the festival stage and push immediate scrutiny before officials can coordinate suppression.', next: 12, addCondition: 'Public Reveal' },
            { text: 'Act on rage, confront a suspect without backup, and abandon evidence discipline in favor of immediate revenge.', next: 'gameover' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 11,
        title: 'Chapter 11: The Fracture Holds',
        text: [
            'By sunrise, Ishaan had what investigators call survivable evidence: independent copies, witness corroboration, financial links, and location data converging on the same actors. The case could still fail, but no longer through one file deletion or one intimidated statement.',
            'Mehra\'s allies moved quickly with denials, legal threats, and procedural delays. Yet each counterclaim now triggered a matching contradiction from logs already in escrow. For the first time since the red moon rose, the truth was not a rumor carried by one frightened witness. It was a structure with weight.',
            'One final decision remained: submit through institutions, gamble on personal confrontation, or pull hidden backups and strengthen the chain before final submission.'
        ],
        choices: [
            { text: 'Submit the full evidence package through formal channels with synchronized release copies and protected witness routing.', next: 'victory' },
            { text: 'Confront Mehra alone without legal backup, trusting moral pressure over process in the final hour.', next: 'gameover' },
            { text: 'Ask Kabir to retrieve chapel locker backups and append them before filing, even if it delays final action.', next: 12, addCondition: 'Pulled Backup' }
        ],
        difficulty: 'hard',
        readCount: 0
    },
    {
        chapterId: 12,
        title: 'Chapter 12: Last Hearing Under the Blood Moon',
        text: [
            'The final hearing opened as rain hit the courthouse windows and red dawn bled into gray daylight. Reporters lined corridors while legal teams fought over admissibility. Ishaan\'s packet now included ledger chains, preserved footage fragments, witness statements, and symbol-route mapping tied to date-stamped transactions.',
            'Mehra appeared composed, but each rebuttal exposed a new inconsistency when cross-checked against escrow copies already sent to outside outlets. Kabir\'s backup files from chapel lockers closed the largest gap: proof that archive edits were deliberate and approved through private credentials linked to foundation accounts.',
            'This was the last branch. Truth could be made permanent, traded away, or destroyed by fear at the edge of completion.'
        ],
        choices: [
            { text: 'Present the complete chain before the magistrate and release synchronized copies to press and investigators at the same moment.', next: 'victory' },
            { text: 'Accept a private settlement for personal safety and silence, leaving Arjun\'s case unresolved in public record.', next: 'gameover' },
            { text: 'Burn the final files and walk away from the case, choosing escape over consequence and memory over justice.', next: 'gameover' }
        ],
        difficulty: 'hard',
        readCount: 0
    }
];

async function seedDatabase() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose';

        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB');

        // Clear existing chapters
        await Chapter.deleteMany({});
        console.log('Cleared existing chapters');

        // Insert new chapters
        const result = await Chapter.insertMany(chapters);
        console.log(`Seeded ${result.length} chapters`);

        // Display summary
        console.log('\nChapters Added:');
        chapters.forEach(ch => {
            console.log(`   - Chapter ${ch.chapterId}: ${ch.title}`);
        });

        console.log('\nDatabase seeded successfully');
        process.exit(0);

    } catch (error) {
        console.error('Seeding error:', error.message);
        process.exit(1);
    }
}

seedDatabase();
