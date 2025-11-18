import Database from 'better-sqlite3';
import { dev } from '$app/environment';

// Initialize database
const db = new Database(dev ? 'news.db' : 'news.db', {
  verbose: dev ? console.log : undefined
});

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Export database instance for CMS
export { db };

// Create tables
export function initializeDatabase() {
  // Create categories table
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL
    )
  `);

  // Create articles table
  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      summary TEXT,
      content TEXT NOT NULL,
      image_url TEXT,
      author TEXT,
      category TEXT,
      published_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      views INTEGER DEFAULT 0,
      featured BOOLEAN DEFAULT 0,
      FOREIGN KEY (category) REFERENCES categories(slug) ON DELETE SET NULL
    )
  `);

  // Create indexes for better performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
    CREATE INDEX IF NOT EXISTS idx_articles_featured ON articles(featured);
    CREATE INDEX IF NOT EXISTS idx_articles_published_date ON articles(published_date DESC);
  `);

  console.log('Database tables initialized');
}

// Seed data
export function seedDatabase() {
  // Check if already seeded
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count > 0) {
    console.log('Database already seeded');
    return;
  }

  // Insert categories
  const categories = [
    { name: 'Technology', slug: 'technology' },
    { name: 'Politics', slug: 'politics' },
    { name: 'Sports', slug: 'sports' },
    { name: 'Entertainment', slug: 'entertainment' },
    { name: 'Business', slug: 'business' }
  ];

  const insertCategory = db.prepare('INSERT INTO categories (name, slug) VALUES (@name, @slug)');
  const insertManyCategories = db.transaction((cats: typeof categories) => {
    for (const cat of cats) insertCategory.run(cat);
  });
  insertManyCategories(categories);

  // Insert sample articles
  const articles = [
    {
      title: 'AI Revolution: How Machine Learning is Transforming Healthcare',
      slug: 'ai-revolution-healthcare',
      summary: 'Artificial intelligence is making groundbreaking changes in medical diagnosis and treatment planning.',
      content: `
        <p>Artificial intelligence has emerged as one of the most transformative technologies in healthcare, revolutionizing how we diagnose diseases, plan treatments, and manage patient care. The integration of machine learning algorithms into medical practice is creating unprecedented opportunities for improving patient outcomes and reducing healthcare costs.</p>

        <h2>Early Detection and Diagnosis</h2>
        <p>One of the most significant contributions of AI in healthcare is its ability to detect diseases at earlier stages than traditional methods. Machine learning models can analyze medical images with remarkable accuracy, often surpassing human radiologists in identifying subtle patterns that indicate early-stage cancers, neurological conditions, and cardiovascular diseases.</p>

        <p>Recent studies have shown that AI algorithms can detect breast cancer in mammograms with 94.5% accuracy, reducing false positives by 5.7% and false negatives by 9.4%. This improvement translates to thousands of lives saved annually through earlier intervention and more accurate diagnosis.</p>

        <h2>Personalized Treatment Plans</h2>
        <p>AI is enabling a new era of personalized medicine, where treatment plans are tailored to individual patients based on their genetic makeup, lifestyle factors, and medical history. Machine learning algorithms can analyze vast amounts of patient data to predict which treatments are most likely to be effective for specific individuals, reducing the trial-and-error approach that has traditionally characterized medicine.</p>

        <p>This personalization extends to drug dosing, where AI systems can calculate optimal medication levels based on a patient's metabolism, age, weight, and other factors, minimizing side effects while maximizing therapeutic benefits.</p>

        <h2>Accelerating Drug Discovery</h2>
        <p>The pharmaceutical industry is leveraging AI to dramatically reduce the time and cost of drug development. Machine learning models can screen millions of compounds in days, predicting which molecules are most likely to become effective drugs. This acceleration is particularly crucial for addressing emerging health threats and rare diseases.</p>

        <h2>Challenges and Future Directions</h2>
        <p>Despite its promise, AI in healthcare faces several challenges, including data privacy concerns, the need for diverse training datasets, and the importance of maintaining human oversight in medical decision-making. Regulatory frameworks are still evolving to address these concerns while fostering innovation.</p>

        <p>As technology continues to advance, we can expect AI to play an increasingly central role in healthcare, from routine administrative tasks to complex surgical procedures. The key will be ensuring that these technologies are developed and deployed ethically, with patient welfare as the paramount concern.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&h=600&fit=crop',
      author: 'Dr. Sarah Chen',
      category: 'technology',
      featured: 1,
      published_date: '2024-11-15 10:30:00'
    },
    {
      title: 'Global Climate Summit Reaches Historic Agreement',
      slug: 'climate-summit-agreement',
      summary: 'World leaders commit to ambitious carbon reduction targets at international climate conference.',
      content: `
        <p>In a landmark moment for environmental policy, representatives from 195 countries have reached a historic agreement at the Global Climate Summit, committing to unprecedented carbon reduction targets and renewable energy investments. The accord, which comes after two weeks of intensive negotiations, represents the most ambitious climate action plan in history.</p>

        <h2>Key Commitments</h2>
        <p>The agreement includes several groundbreaking commitments that will fundamentally reshape global energy policy. Developed nations have pledged to achieve net-zero carbon emissions by 2040, ten years ahead of previous targets. Developing nations will receive $500 billion in climate finance over the next decade to support their transition to renewable energy.</p>

        <p>Additionally, all participating countries have agreed to phase out coal power by 2035, with interim targets for reducing coal use by 50% by 2028. This represents a significant acceleration of the timeline previously discussed in international forums.</p>

        <h2>Renewable Energy Investment</h2>
        <p>A central component of the agreement is a global commitment to triple renewable energy capacity by 2030. This will involve massive investments in solar, wind, and emerging technologies like green hydrogen and advanced battery storage. The plan includes provisions for technology transfer to ensure that developing nations have access to the latest clean energy innovations.</p>

        <h2>Forest Conservation</h2>
        <p>The summit also produced a comprehensive framework for forest conservation and reforestation. Countries with significant forest resources will receive economic incentives to protect and expand their forests, which play a crucial role in carbon sequestration. The goal is to end deforestation globally by 2030 and begin net reforestation by 2035.</p>

        <h2>Implementation and Accountability</h2>
        <p>To ensure compliance, the agreement establishes a new international monitoring body with the authority to verify emissions data and track progress toward targets. Countries that fail to meet their commitments will face economic penalties, though the framework emphasizes support and cooperation over punishment.</p>

        <h2>Reactions and Next Steps</h2>
        <p>Environmental advocates have cautiously welcomed the agreement while emphasizing the need for immediate action. "This is an important step forward, but words must be followed by deeds," said Maria Rodriguez, director of the Global Climate Alliance. "The real test will be in implementation."</p>

        <p>Business leaders have expressed mixed reactions, with renewable energy companies celebrating the new opportunities while fossil fuel industries warn of economic disruption. However, many major corporations have already begun adjusting their strategies in anticipation of the policy shifts.</p>

        <p>The agreement will be formally ratified at the United Nations General Assembly next month, with implementation beginning in early 2025.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1569163139394-de4798686625?w=1200&h=600&fit=crop',
      author: 'James Patterson',
      category: 'politics',
      featured: 1,
      published_date: '2024-11-14 14:20:00'
    },
    {
      title: 'Championship Finals: Underdogs Stun Defending Champions',
      slug: 'championship-finals-upset',
      summary: 'In a thrilling finish, the underdog team defeats the three-time defending champions in overtime.',
      content: `
        <p>In one of the most dramatic championship finals in recent memory, the Phoenix Strikers defeated the defending champions, the Metro Warriors, 98-95 in overtime, completing one of the greatest upsets in sports history. The Strikers, who barely made the playoffs as the eighth seed, showed remarkable resilience and determination throughout their unlikely championship run.</p>

        <h2>The Game</h2>
        <p>The final was a back-and-forth affair from the opening tip, with neither team leading by more than seven points at any point in regulation. The Warriors, seeking their fourth consecutive title, appeared to have the game in hand with a five-point lead and just two minutes remaining. However, the Strikers' veteran point guard Marcus Johnson orchestrated a remarkable comeback, scoring eight consecutive points to force overtime.</p>

        <p>In the extra period, it was rookie sensation Amy Williams who became the hero, hitting a three-pointer with 4.3 seconds remaining to give the Strikers their first championship in franchise history. The shot capped off a 27-point performance from Williams, who was later named Finals MVP.</p>

        <h2>The Journey</h2>
        <p>The Strikers' path to the championship was nothing short of miraculous. After finishing the regular season with a modest 42-40 record, they entered the playoffs as heavy underdogs. They upset the top-seeded Coastal Eagles in the first round, then defeated the second-seeded Mountain Lions in a thrilling seven-game series.</p>

        <p>Their semifinal victory over the River Hawks was perhaps their most impressive performance, as they won three straight elimination games to advance to the finals. Throughout the playoffs, the team's chemistry and never-say-die attitude became their trademark.</p>

        <h2>Key Players</h2>
        <p>While Williams' heroics in the final game captured headlines, the championship was truly a team effort. Johnson averaged 18 points and 11 assists throughout the playoffs, providing veteran leadership to a relatively young roster. Center David Martinez controlled the paint, averaging 14 rebounds per game in the finals while limiting Warriors star big man Anthony Davis to below his season averages.</p>

        <h2>Historical Context</h2>
        <p>The victory marks only the third time in league history that an eighth seed has won the championship, and the first time since 1995. It also ends the Warriors' dynasty, which many analysts were comparing to the great teams of previous eras. The loss raises questions about the Warriors' future, as several key players are entering free agency this summer.</p>

        <h2>Looking Ahead</h2>
        <p>For the Strikers, the challenge now becomes building on this success and avoiding the fate of other unlikely champions who failed to sustain their excellence. General Manager Patricia Williams (no relation to Amy) has already indicated that the team will prioritize keeping the core group together, though salary cap constraints may make that difficult.</p>

        <p>The victory parade is scheduled for Thursday, with the city expecting hundreds of thousands of fans to celebrate the team's first championship in its 30-year history.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&h=600&fit=crop',
      author: 'Michael Torres',
      category: 'sports',
      featured: 1,
      published_date: '2024-11-13 22:45:00'
    },
    {
      title: 'Streaming Wars: New Platform Disrupts Entertainment Industry',
      slug: 'streaming-wars-new-platform',
      summary: 'A innovative streaming service is challenging established players with revolutionary pricing and content strategy.',
      content: `
        <p>The entertainment industry is experiencing another seismic shift as StreamNext, a new streaming platform, has quickly gained 50 million subscribers in just six months since launch. The platform's innovative approach to content delivery and pricing is forcing established players to reconsider their strategies in an increasingly competitive market.</p>

        <h2>The StreamNext Model</h2>
        <p>Unlike traditional streaming services that charge a flat monthly fee, StreamNext employs a hybrid model that combines ad-supported free content with à la carte premium options. Users can watch a vast library of content for free with advertisements, or pay small fees (typically $0.99 to $3.99) to watch specific premium shows or movies without ads.</p>

        <p>This approach addresses a growing consumer concern about "subscription fatigue" - the burden of managing and paying for multiple streaming services. StreamNext also offers a traditional monthly subscription option at $9.99, which includes access to all premium content, making it competitive with established platforms while offering more flexibility.</p>

        <h2>Content Strategy</h2>
        <p>StreamNext has differentiated itself through aggressive investments in diverse, high-quality original content. The platform has partnered with independent filmmakers and content creators worldwide, offering creative freedom and fair compensation in exchange for exclusive distribution rights.</p>

        <p>This strategy has resulted in several breakout hits, including the science fiction series "Quantum Divide" and the documentary "Hidden Voices," both of which have received critical acclaim and strong viewer engagement. The platform's algorithm also prioritizes diverse content discovery, helping users find shows from different cultures and languages.</p>

        <h2>Technology Innovation</h2>
        <p>The platform leverages advanced AI technology to personalize content recommendations while respecting user privacy. Unlike competitors that rely heavily on detailed user tracking, StreamNext uses federated learning techniques that keep personal data on users' devices while still enabling sophisticated recommendations.</p>

        <p>Additionally, StreamNext has introduced "Social Watch," a feature that allows users to watch content together virtually, with synchronized playback and integrated video chat. This feature has proven particularly popular among younger demographics and has helped the platform build a strong community aspect.</p>

        <h2>Industry Impact</h2>
        <p>The rapid rise of StreamNext has sent shockwaves through the entertainment industry. Several established streaming platforms have reported subscriber losses, and there's growing pressure to match StreamNext's flexible pricing options. Some industry analysts predict a broader shift toward hybrid models across the industry.</p>

        <p>Content creators are also taking notice, with several high-profile filmmakers and showrunners expressing interest in working with StreamNext due to its creator-friendly policies and global reach.</p>

        <h2>Challenges Ahead</h2>
        <p>Despite its early success, StreamNext faces significant challenges. The company is not yet profitable, having invested heavily in content acquisition and technology development. There are also questions about whether the hybrid model can sustain the platform long-term, particularly as content costs continue to rise.</p>

        <p>Competition is intensifying, with established players beginning to experiment with their own flexible pricing models. The platform will need to continue innovating to maintain its competitive edge in an industry known for rapid change.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=1200&h=600&fit=crop',
      author: 'Lisa Anderson',
      category: 'entertainment',
      featured: 0,
      published_date: '2024-11-12 16:10:00'
    },
    {
      title: 'Tech Giants Face Antitrust Scrutiny in Multiple Countries',
      slug: 'tech-antitrust-scrutiny',
      summary: 'Regulatory authorities worldwide are coordinating efforts to address monopolistic practices in the tech industry.',
      content: `
        <p>In an unprecedented coordinated effort, regulatory authorities in the United States, European Union, and several Asian countries have launched simultaneous antitrust investigations into major technology companies. The probes focus on alleged anti-competitive practices in digital advertising, app store management, and data handling.</p>

        <h2>The Investigations</h2>
        <p>The investigations target several of the world's largest technology companies, examining their market dominance in key sectors. U.S. authorities are particularly focused on app store policies that require developers to use proprietary payment systems and charge commissions up to 30% on transactions.</p>

        <p>European regulators are investigating preferential treatment of first-party services in search results and digital marketplaces. Asian authorities are examining data sharing practices and their impact on smaller competitors trying to enter the market.</p>

        <h2>Potential Remedies</h2>
        <p>While the investigations are ongoing, regulators have indicated several potential remedies being considered. These include mandatory interoperability requirements, restrictions on self-preferencing behavior, and structural separations that would prevent companies from competing in markets where they also serve as gatekeepers.</p>

        <p>Some proposals would require major platforms to allow third-party app stores and alternative payment systems, fundamentally changing how mobile ecosystems operate. Other proposals focus on data portability, requiring companies to make it easier for users to transfer their data to competing services.</p>

        <h2>Industry Response</h2>
        <p>The targeted companies have defended their practices, arguing that their integrated ecosystems provide better security, user experience, and quality control. They contend that proposed remedies could compromise user privacy and security while stifling innovation.</p>

        <p>"Our app store policies exist to protect users from malware and fraud," said a spokesperson for one major platform. "Requiring us to allow unrestricted third-party apps would create serious security vulnerabilities."</p>

        <p>However, smaller tech companies and app developers have largely welcomed the scrutiny, arguing that current practices make it virtually impossible to compete fairly against the platforms' own services.</p>

        <h2>Economic Implications</h2>
        <p>The investigations could have far-reaching economic implications. If regulators impose strict restrictions or break up certain business units, it could fundamentally reshape the technology industry's competitive landscape. Some analysts predict this could spur innovation by lowering barriers to entry for new competitors.</p>

        <p>However, there are concerns about potential negative effects on consumers, particularly if restrictions limit the ability of platforms to subsidize services through revenue from their most profitable divisions.</p>

        <h2>International Coordination</h2>
        <p>The coordinated nature of these investigations marks a new phase in tech regulation. Historically, different jurisdictions have taken divergent approaches, creating a fragmented regulatory landscape. The current cooperation suggests a recognition that tech platforms' global operations require globally coordinated responses.</p>

        <p>Regulators have established working groups to share information and coordinate timing of potential enforcement actions, aiming to prevent companies from simply shifting operations to jurisdictions with lighter regulation.</p>

        <h2>Timeline and Next Steps</h2>
        <p>The investigations are expected to take at least 18-24 months, with preliminary findings likely in early 2025. Companies under investigation have pledged to cooperate with regulators while continuing to defend their business practices through legal channels.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&h=600&fit=crop',
      author: 'Robert Kim',
      category: 'business',
      featured: 0,
      published_date: '2024-11-11 11:30:00'
    }
  ];

  // Continue with more articles...
  const moreArticles = [
    {
      title: 'Breakthrough in Quantum Computing Promises New Era of Technology',
      slug: 'quantum-computing-breakthrough',
      summary: 'Scientists achieve quantum supremacy with practical applications for cryptography and drug discovery.',
      content: `
        <p>Researchers at the Institute for Advanced Computing have achieved a major breakthrough in quantum computing, demonstrating sustained quantum coherence for over an hour—a thousand-fold improvement over previous records. This achievement brings practical quantum computers significantly closer to reality.</p>

        <h2>Technical Achievement</h2>
        <p>The breakthrough involves a new approach to error correction that dramatically reduces the impact of environmental interference on quantum systems. By using topological quantum bits (qubits) arranged in a novel lattice structure, the team was able to maintain quantum states long enough to perform complex calculations that would take classical computers thousands of years.</p>

        <h2>Practical Applications</h2>
        <p>The advance has immediate implications for several fields. In cryptography, quantum computers could break current encryption methods, necessitating the development of quantum-resistant algorithms. The pharmaceutical industry could use quantum computers to simulate molecular interactions, dramatically accelerating drug discovery.</p>

        <p>Financial institutions are interested in quantum computing's potential for portfolio optimization and risk analysis. Climate scientists believe quantum computers could create more accurate climate models by processing vast amounts of atmospheric data.</p>

        <h2>Challenges Remaining</h2>
        <p>Despite this progress, several challenges remain before quantum computers become commercially viable. The systems still require extremely cold temperatures (near absolute zero) and sophisticated isolation from environmental interference. Scaling up from laboratory prototypes to production systems will require overcoming significant engineering hurdles.</p>

        <h2>Industry Investment</h2>
        <p>Major technology companies and governments are investing billions in quantum computing research. The global quantum computing market is projected to reach $125 billion by 2030, with applications spanning artificial intelligence, materials science, and optimization problems.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&h=600&fit=crop',
      author: 'Dr. Sarah Chen',
      category: 'technology',
      featured: 0,
      published_date: '2024-11-10 09:15:00'
    },
    {
      title: 'Economic Summit Addresses Global Inflation Concerns',
      slug: 'economic-summit-inflation',
      summary: 'Central bank leaders discuss coordinated approach to managing inflation without triggering recession.',
      content: `
        <p>Finance ministers and central bank governors from the world's largest economies convened this week for an emergency economic summit to address persistent inflation that has strained household budgets and tested monetary policy frameworks globally.</p>

        <h2>Current Situation</h2>
        <p>Inflation rates in major economies have remained elevated despite aggressive interest rate increases over the past 18 months. The situation has created a policy dilemma: further rate increases risk triggering recession, while maintaining current rates may allow inflation to become entrenched.</p>

        <h2>Policy Responses</h2>
        <p>The summit produced a joint statement committing to "coordinated but flexible" monetary policy, recognizing that different economies face different challenges. Developed nations pledged to maintain restrictive monetary policy until inflation clearly trends downward, while providing targeted support for vulnerable populations.</p>

        <p>Emerging economies received commitments for currency swap lines and financial support to help them manage inflation without depleting foreign exchange reserves or defaulting on debt obligations.</p>

        <h2>Structural Reforms</h2>
        <p>Beyond monetary policy, leaders discussed structural reforms to address underlying inflation drivers. These include measures to increase housing supply, invest in renewable energy to reduce fossil fuel dependence, and streamline supply chains to reduce bottlenecks.</p>

        <h2>Market Reaction</h2>
        <p>Financial markets responded cautiously to the summit outcomes, with stocks rising modestly on hopes that coordinated action might allow for a "soft landing." Bond yields declined slightly, suggesting investors believe inflation may moderate without requiring further significant rate increases.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&h=600&fit=crop',
      author: 'Jennifer Martinez',
      category: 'business',
      featured: 0,
      published_date: '2024-11-09 13:20:00'
    },
    {
      title: 'Historic Space Mission Successfully Reaches Mars',
      slug: 'mars-mission-success',
      summary: 'International space mission lands on Mars, beginning search for signs of ancient microbial life.',
      content: `
        <p>After a seven-month journey through space, the international Mars Exploration Mission successfully landed its rover and helicopter on the red planet's surface yesterday, marking humanity's most ambitious attempt to search for evidence of ancient life beyond Earth.</p>

        <h2>Mission Objectives</h2>
        <p>The mission's primary objective is to search for biosignatures—chemical or physical evidence of past life—in rock samples from an ancient lake bed. The landing site was carefully chosen based on satellite imagery showing geological features consistent with sustained liquid water presence billions of years ago.</p>

        <h2>Technology Showcase</h2>
        <p>The mission showcases several technological firsts. The rover is equipped with advanced instruments capable of analyzing rock composition at the molecular level without returning samples to Earth. The accompanying helicopter drone can survey large areas, identifying the most promising locations for detailed investigation.</p>

        <p>Solar panels using new high-efficiency photovoltaic cells provide 40% more power than previous designs, allowing for extended operations even during Mars' dust storm season. The mission's communication system can transmit data at unprecedented speeds, enabling near-real-time monitoring from Earth.</p>

        <h2>International Collaboration</h2>
        <p>The mission represents a triumph of international cooperation, with contributions from space agencies in 15 countries. Scientists from around the world will analyze the data, with findings to be published in open-access journals to ensure global access to knowledge gained.</p>

        <h2>Scientific Significance</h2>
        <p>Discovery of past life on Mars would have profound implications for understanding life's origins and prevalence in the universe. Even if no evidence is found, the mission will provide valuable data about Mars' geological history and potential for future human exploration.</p>

        <h2>Next Steps</h2>
        <p>Over the coming weeks, mission controllers will test all systems before beginning the primary science operations. The rover is expected to operate for at least two Earth years, though engineers hope it will continue much longer, as previous Mars rovers have exceeded their design lifespans by years or even decades.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&h=600&fit=crop',
      author: 'Dr. Sarah Chen',
      category: 'technology',
      featured: 0,
      published_date: '2024-11-08 18:30:00'
    },
    {
      title: 'Major Film Studio Announces Shift to Sustainable Production',
      slug: 'sustainable-film-production',
      summary: 'Leading entertainment company commits to carbon-neutral productions and virtual set technology.',
      content: `
        <p>In a groundbreaking announcement, Stellar Pictures has committed to achieving carbon-neutral productions across all its films and television shows by 2025. The initiative includes major investments in virtual production technology and renewable energy infrastructure at studio facilities worldwide.</p>

        <h2>Virtual Production Revolution</h2>
        <p>The centerpiece of Stellar's sustainability initiative is a $500 million investment in virtual production stages. These facilities use massive LED screens to display digitally created environments in real-time, eliminating the need for location shoots that require transporting cast, crew, and equipment.</p>

        <p>Virtual production also reduces waste from set construction and demolition, as digital environments can be modified instantly without physical materials. The technology has advanced to the point where it's often indistinguishable from traditional location filming in the final product.</p>

        <h2>Renewable Energy Commitment</h2>
        <p>All Stellar production facilities will transition to 100% renewable energy by early next year. The company is installing solar panels on studio lots and entering long-term power purchase agreements for wind energy. When location shoots are necessary, the company will use electric vehicles and generators powered by renewable diesel.</p>

        <h2>Industry Leadership</h2>
        <p>Industry analysts view Stellar's commitment as potentially transformative for entertainment production. "When a major studio makes this kind of investment, it sends a signal to the entire industry," said Maria Rodriguez, director of the Film Sustainability Alliance. "We expect others will follow suit."</p>

        <h2>Economic Considerations</h2>
        <p>While the initial investment is substantial, Stellar executives argue the long-term economics are favorable. Virtual production can significantly reduce production costs by minimizing travel, accommodation, and location fees. The technology also allows for greater creative flexibility and can accelerate production schedules.</p>

        <h2>Creative Impact</h2>
        <p>Directors and cinematographers are embracing the new technology, noting it provides unprecedented creative control. Lighting can be adjusted instantly to match any time of day, and impossible camera angles become possible. Several high-profile directors have already committed to using virtual production for upcoming projects.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&h=600&fit=crop',
      author: 'Lisa Anderson',
      category: 'entertainment',
      featured: 0,
      published_date: '2024-11-07 10:45:00'
    },
    {
      title: 'Olympic Committee Approves New Sports for 2028 Games',
      slug: 'olympic-new-sports-2028',
      summary: 'Esports and parkour among five new disciplines added to Olympic program for Los Angeles games.',
      content: `
        <p>The International Olympic Committee has approved the addition of five new sports to the 2028 Summer Olympics in Los Angeles, marking the most significant expansion of the Olympic program in decades. The additions reflect changing athletic interests and the Committee's efforts to appeal to younger audiences.</p>

        <h2>The New Sports</h2>
        <p>Esports makes its Olympic debut with competitions in three popular games representing different genres: a multiplayer online battle arena, a first-person shooter, and a sports simulation. The selections prioritize games with established competitive scenes and global followings.</p>

        <p>Parkour, also known as freerunning, will feature athletes navigating complex obstacle courses with acrobatic movements. The discipline has grown from a street movement to organized competition with millions of participants worldwide.</p>

        <p>Other additions include flag football, reflecting the global growth of American football; squash, which has long sought Olympic inclusion; and lacrosse, returning to the Olympics for the first time in over a century.</p>

        <h2>Controversy and Support</h2>
        <p>The esports inclusion has proven particularly controversial. Traditional sports purists question whether video game competition constitutes "sport" in the Olympic sense. However, supporters note that esports requires intense training, strategy, and reflexes comparable to traditional sports.</p>

        <p>"The Olympics have always evolved to reflect society," said IOC President Thomas Bach. "These additions will bring new audiences to the Olympic movement while maintaining our commitment to athletic excellence."</p>

        <h2>Athlete Perspective</h2>
        <p>Professional esports athletes have welcomed the Olympic opportunity, though some express concerns about how competitions will be structured and whether they'll conflict with existing professional commitments. Parkour athletes are thrilled at the mainstream recognition Olympic inclusion brings.</p>

        <h2>Economic Impact</h2>
        <p>The additions are expected to boost Olympic viewership, particularly among younger demographics who may not follow traditional Olympic sports. Sponsors targeting youth markets have expressed strong interest in supporting the new events.</p>

        <h2>Selection Process</h2>
        <p>The selection process for esports titles will be finalized by 2026, allowing adequate time for qualification tournaments. The parkour course designs are being developed in collaboration with the sport's international federation to ensure they showcase the discipline's creativity and athleticism.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=1200&h=600&fit=crop',
      author: 'Michael Torres',
      category: 'sports',
      featured: 0,
      published_date: '2024-11-06 15:00:00'
    },
    {
      title: 'Education Technology Transforms Remote Learning Experience',
      slug: 'edtech-transforms-learning',
      summary: 'New platforms use AI and VR to create immersive educational experiences rivaling in-person instruction.',
      content: `
        <p>Educational technology companies are unveiling platforms that leverage artificial intelligence and virtual reality to create learning experiences that educators say rival or exceed traditional classroom instruction. The innovations come as schools and universities seek to improve remote and hybrid learning models that emerged during the pandemic.</p>

        <h2>AI-Powered Personalization</h2>
        <p>The latest generation of educational software uses AI to adapt in real-time to each student's learning style, pace, and knowledge gaps. Systems can identify when a student is struggling with a concept and automatically provide additional explanations, practice problems, or alternative approaches.</p>

        <p>These systems analyze not just whether students answer questions correctly, but how they arrive at answers, allowing for nuanced understanding of their thinking processes. Teachers receive detailed insights into each student's progress, enabling targeted interventions.</p>

        <h2>Virtual Reality Classrooms</h2>
        <p>VR technology is creating immersive learning environments that transport students to historical events, inside biological systems, or to distant planets. Medical students can practice surgical procedures in VR, engineering students can design and test structures in virtual space, and language learners can navigate virtual environments where they must use their target language.</p>

        <p>The technology also enables remote collaboration, with students from different locations meeting in shared virtual spaces. Early studies suggest these immersive experiences significantly improve knowledge retention compared to traditional methods.</p>

        <h2>Accessibility Improvements</h2>
        <p>Modern educational platforms are being designed with accessibility as a priority rather than an afterthought. AI-powered transcription and translation make content available in multiple languages and formats. Adaptive interfaces accommodate various disabilities, ensuring all students can participate fully.</p>

        <h2>Teacher Perspectives</h2>
        <p>Educators have mixed reactions to these technologies. Many appreciate tools that handle administrative tasks and provide detailed student analytics, freeing them to focus on high-value interactions. However, some worry about over-reliance on technology and the potential loss of human connection in education.</p>

        <p>"Technology should enhance teaching, not replace it," said Dr. Patricia Williams, an education professor. "The most effective implementations use technology to handle routine tasks while teachers focus on mentorship, critical thinking, and social-emotional learning."</p>

        <h2>Research Outcomes</h2>
        <p>Preliminary research suggests positive outcomes from technology-enhanced learning, particularly for students who struggle in traditional settings. Personalized pacing allows advanced students to move ahead while ensuring struggling students receive necessary support. However, researchers caution that long-term studies are needed to fully understand impacts.</p>

        <h2>Equity Concerns</h2>
        <p>Despite potential benefits, significant equity concerns remain. Access to required technology varies greatly by socioeconomic status and geography. Digital literacy gaps can disadvantage some students even when they have access to devices and internet connectivity.</p>

        <p>Advocates are calling for public investment to ensure all students can benefit from educational technology advances, rather than innovations widening existing achievement gaps.</p>
      `,
      image_url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&h=600&fit=crop',
      author: 'Dr. Sarah Chen',
      category: 'technology',
      featured: 0,
      published_date: '2024-11-05 12:00:00'
    }
  ];

  const allArticles = [...articles, ...moreArticles];

  const insertArticle = db.prepare(`
    INSERT INTO articles (title, slug, summary, content, image_url, author, category, featured, published_date)
    VALUES (@title, @slug, @summary, @content, @image_url, @author, @category, @featured, @published_date)
  `);

  const insertManyArticles = db.transaction((arts: typeof allArticles) => {
    for (const art of arts) insertArticle.run(art);
  });

  insertManyArticles(allArticles);

  console.log('Database seeded with sample data');
}

export default db;
