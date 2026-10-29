import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient, UserRole } from '@prisma/client'

const prisma = new PrismaClient()
const passwordHash = await bcrypt.hash('Workify2026!', 12)

const people = [
  ['Amina Wanjiku', 'admin.amina@workify.demo', UserRole.ADMIN, 'system administrator'],
  ['Brian Otieno', 'admin.brian@workify.demo', UserRole.ADMIN, 'system administrator'],
  ['Carol Njeri', 'admin.carol@workify.demo', UserRole.ADMIN, 'system administrator'],
  ['Kevin Mwangi', 'kevin.mwangi@workify.demo', UserRole.CLIENT, 'employer'],
  ['Faith Achieng', 'faith.achieng@workify.demo', UserRole.CLIENT, 'employer'],
  ['David Kiptoo', 'david.kiptoo@workify.demo', UserRole.CLIENT, 'employer'],
  ['Mercy Wambui', 'mercy.wambui@workify.demo', UserRole.CLIENT, 'employer'],
  ['James Mutua', 'james.mutua@workify.demo', UserRole.CLIENT, 'employer'],
  ['Sheila Atieno', 'sheila.atieno@workify.demo', UserRole.CLIENT, 'employer'],
  ['Allan Kamau', 'allan.kamau@workify.demo', UserRole.CLIENT, 'employer'],
  ['Purity Wairimu', 'purity.wairimu@workify.demo', UserRole.CLIENT, 'employer'],
  ['Dennis Ouma', 'dennis.ouma@workify.demo', UserRole.CLIENT, 'employer'],
  ['Esther Wanjala', 'esther.wanjala@workify.demo', UserRole.CLIENT, 'employer'],
  ['John Kariuki', 'john.kariuki@workify.demo', UserRole.CLIENT, 'employer'],
  ['Linet Chebet', 'linet.chebet@workify.demo', UserRole.CLIENT, 'employer'],
  ['Mark Muriuki', 'mark.muriuki@workify.demo', UserRole.WORKER, 'graduate'],
  ['Agnes Nyambura', 'agnes.nyambura@workify.demo', UserRole.WORKER, 'student'],
  ['Peter Odhiambo', 'peter.odhiambo@workify.demo', UserRole.WORKER, 'trainee'],
  ['Sharon Muthoni', 'sharon.muthoni@workify.demo', UserRole.WORKER, 'graduate'],
  ['Samuel Kiprono', 'samuel.kiprono@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Cynthia Auma', 'cynthia.auma@workify.demo', UserRole.WORKER, 'student'],
  ['Eric Maina', 'eric.maina@workify.demo', UserRole.WORKER, 'trainee'],
  ['Joyce Wanjiru', 'joyce.wanjiru@workify.demo', UserRole.WORKER, 'graduate'],
  ['Victor Musyoka', 'victor.musyoka@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Brenda Chepngeno', 'brenda.chepngeno@workify.demo', UserRole.WORKER, 'student'],
  ['George Kibet', 'george.kibet@workify.demo', UserRole.WORKER, 'trainee'],
  ['Irene Naliaka', 'irene.naliaka@workify.demo', UserRole.WORKER, 'graduate'],
  ['Collins Wachira', 'collins.wachira@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Diana Mwangangi', 'diana.mwangangi@workify.demo', UserRole.WORKER, 'student'],
  ['Nelson Barasa', 'nelson.barasa@workify.demo', UserRole.WORKER, 'trainee'],
  ['Ruth Wairimu', 'ruth.wairimu@workify.demo', UserRole.WORKER, 'graduate'],
  ['Isaac Ndungu', 'isaac.ndungu@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Grace Atieno', 'grace.atieno@workify.demo', UserRole.WORKER, 'student'],
  ['Martin Karanja', 'martin.karanja@workify.demo', UserRole.WORKER, 'trainee'],
  ['Hellen Jepchirchir', 'hellen.jepchirchir@workify.demo', UserRole.WORKER, 'graduate'],
  ['Paul Mumo', 'paul.mumo@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Beatrice Wambui', 'beatrice.wambui@workify.demo', UserRole.WORKER, 'student'],
  ['Ronald Owiti', 'ronald.owiti@workify.demo', UserRole.WORKER, 'trainee'],
  ['Naomi Nduta', 'naomi.nduta@workify.demo', UserRole.WORKER, 'graduate'],
  ['Felix Muthama', 'felix.muthama@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Lucy Akinyi', 'lucy.akinyi@workify.demo', UserRole.WORKER, 'student'],
  ['Vincent Mburu', 'vincent.mburu@workify.demo', UserRole.WORKER, 'trainee'],
  ['Janet Kendi', 'janet.kendi@workify.demo', UserRole.WORKER, 'graduate'],
  ['Oscar Ndegwa', 'oscar.ndegwa@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Mary Wanjiku', 'mary.wanjiku@workify.demo', UserRole.WORKER, 'student'],
  ['Daniel Ochieng', 'daniel.ochieng@workify.demo', UserRole.WORKER, 'trainee'],
  ['Ann Mumbi', 'ann.mumbi@workify.demo', UserRole.WORKER, 'graduate'],
  ['Joseph Kiplagat', 'joseph.kiplagat@workify.demo', UserRole.WORKER, 'self-taught'],
  ['Eunice Waweru', 'eunice.waweru@workify.demo', UserRole.WORKER, 'student'],
  ['Fredrick Omondi', 'fredrick.omondi@workify.demo', UserRole.WORKER, 'trainee'],
  ['Lilian Wanjiru', 'lilian.wanjiru@workify.demo', UserRole.WORKER, 'graduate'],
]

async function seed() {
  await Promise.all(people.map(([name, email, role, persona]) => prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role, persona },
    create: { name, email, passwordHash, role, persona },
  })))
  const jobSeeds = [
    ['kevin.mwangi@workify.demo', 'Social media campaign for a local salon', 'Plan and create a month of social media content for a growing Nairobi salon.', 'Digital Marketing', 'Remote', 18000, 'OPEN'],
    ['faith.achieng@workify.demo', 'Logo and brand identity for a food business', 'Develop a fresh visual identity, logo, and starter brand guide for a youth-led food business.', 'Design & Creative', 'Remote', 25000, 'PENDING_REVIEW'],
    ['david.kiptoo@workify.demo', 'Responsive landing page for a training programme', 'Build a clear, mobile-friendly landing page with an enquiry form and programme information.', 'Web & Software', 'Hybrid', 42000, 'OPEN'],
    ['mercy.wambui@workify.demo', 'Product photography for handmade accessories', 'Photograph a new accessories collection for an online catalogue and social media launch.', 'Video & Photography', 'On-site', 16000, 'PENDING_REVIEW'],
    ['james.mutua@workify.demo', 'Customer research and data entry support', 'Organise survey results and prepare a short findings summary for a small business project.', 'Business & Admin', 'Remote', 12000, 'OPEN'],
    ['sheila.atieno@workify.demo', 'Maths and science revision tutor', 'Support a Form Four learner with weekly revision sessions before national examinations.', 'Tutoring & Coaching', 'Remote', 14000, 'OPEN'],
  ]
  const variedJobs = [
    ['Fix leaking kitchen sink and replace tap', 'Repair a leaking sink, fit a new tap, and test all pipe connections.', 'Technical & Trades', 'On-site', 4500, 'OPEN'],
    ['Install security lights at small shop', 'Supply guidance and install two outdoor security lights with safe wiring.', 'Technical & Trades', 'On-site', 8500, 'OPEN'],
    ['Repair washing machine drainage fault', 'Diagnose and repair a washing machine that is not draining correctly.', 'Technical & Trades', 'On-site', 6000, 'PENDING_REVIEW'],
    ['Paint a two-bedroom apartment', 'Prepare walls and paint a two-bedroom apartment with a clean professional finish.', 'Technical & Trades', 'On-site', 30000, 'OPEN'],
    ['Catering for 40-person graduation lunch', 'Prepare and serve a Kenyan lunch menu for a graduation celebration.', 'Business & Admin', 'On-site', 36000, 'OPEN'],
    ['Birthday event photography', 'Capture a three-hour family birthday event and deliver edited photos.', 'Video & Photography', 'On-site', 12000, 'OPEN'],
    ['Primary school English tutor', 'Offer patient weekly English tuition for a Class Seven learner.', 'Tutoring & Coaching', 'Hybrid', 9000, 'OPEN'],
    ['Furniture delivery within Nairobi', 'Collect and deliver packaged furniture safely within Nairobi.', 'Technical & Trades', 'On-site', 5500, 'PENDING_REVIEW'],
    ['Clean and organise business receipts', 'Enter and organise monthly receipts in a clear spreadsheet.', 'Business & Admin', 'Remote', 7000, 'OPEN'],
    ['Design a restaurant menu', 'Create a print-ready and mobile-friendly menu for a neighbourhood restaurant.', 'Design & Creative', 'Remote', 10000, 'OPEN'],
    ['Greenhouse tomato crop support', 'Assist with pruning, staking, and weekly crop-care tasks in a small greenhouse.', 'Technical & Trades', 'On-site', 8000, 'OPEN'],
    ['Deep clean a move-in apartment', 'Provide a complete deep clean before a family moves into an apartment.', 'Technical & Trades', 'On-site', 6500, 'OPEN'],
    ['Weld a metal gate repair', 'Repair damaged hinges and reinforce a residential metal gate.', 'Technical & Trades', 'On-site', 11000, 'PENDING_REVIEW'],
    ['Install ceiling fan and light fitting', 'Safely install one ceiling fan and a new living-room light fitting.', 'Technical & Trades', 'On-site', 5000, 'OPEN'],
    ['Build shelves for a small shop', 'Measure, cut, and install sturdy display shelves for a local shop.', 'Technical & Trades', 'On-site', 18000, 'OPEN'],
    ['Create bridal makeup look', 'Provide bridal makeup and simple hairstyling for a wedding morning.', 'Design & Creative', 'On-site', 15000, 'OPEN'],
    ['Sew school uniforms', 'Alter and sew a batch of school uniforms before the new term.', 'Technical & Trades', 'On-site', 20000, 'PENDING_REVIEW'],
    ['Repair cracked phone screen', 'Replace a cracked Android phone screen and verify touch response.', 'Technical & Trades', 'On-site', 3500, 'OPEN'],
    ['Set up Wi-Fi for office', 'Install and configure reliable Wi-Fi coverage for a small office.', 'Web & Software', 'On-site', 14000, 'OPEN'],
    ['Transcribe interview recordings', 'Accurately transcribe five short research interview recordings.', 'Writing & Content', 'Remote', 9000, 'OPEN'],
    ['Write product descriptions', 'Write clear product descriptions for 30 locally made products.', 'Writing & Content', 'Remote', 12000, 'OPEN'],
    ['Manage WhatsApp customer enquiries', 'Respond to customer enquiries and keep simple daily records.', 'Business & Admin', 'Remote', 11000, 'OPEN'],
    ['Create posters for youth event', 'Design a poster set and social graphics for a community youth event.', 'Design & Creative', 'Remote', 13500, 'OPEN'],
    ['Edit short cooking videos', 'Edit six vertical recipe videos for social media publishing.', 'Video & Photography', 'Remote', 16000, 'PENDING_REVIEW'],
    ['Install curtain rails and blinds', 'Measure and install curtain rails and blinds in a new home.', 'Technical & Trades', 'On-site', 7500, 'OPEN'],
    ['Repair leaking roof section', 'Inspect and repair a small leaking section of a mabati roof.', 'Technical & Trades', 'On-site', 13000, 'OPEN'],
    ['Wash three cars at office', 'Mobile exterior and interior cleaning for three staff vehicles.', 'Technical & Trades', 'On-site', 6000, 'OPEN'],
    ['Pack and move house items', 'Help pack, load, unload, and organise household items during a move.', 'Technical & Trades', 'On-site', 9000, 'OPEN'],
    ['Create a bookkeeping spreadsheet', 'Set up an easy monthly income and expense tracking spreadsheet.', 'Business & Admin', 'Remote', 8500, 'OPEN'],
    ['Social media content for barbershop', 'Create a week of photo and caption content for a local barbershop.', 'Digital Marketing', 'On-site', 10000, 'OPEN'],
    ['Beginner computer lessons', 'Teach practical computer basics to a small group of adult learners.', 'Tutoring & Coaching', 'On-site', 15000, 'OPEN'],
    ['Repair broken dining chairs', 'Repair and reinforce four wooden dining chairs.', 'Technical & Trades', 'On-site', 7000, 'PENDING_REVIEW'],
    ['Install water tank pipe connection', 'Connect a household water tank to the existing pipe system.', 'Technical & Trades', 'On-site', 12000, 'OPEN'],
    ['Prepare farm produce for market', 'Sort, package, and label fresh produce for market delivery.', 'Technical & Trades', 'On-site', 7500, 'OPEN'],
    ['Landscape a small compound', 'Plant grass, flowers, and create a simple tidy garden layout.', 'Technical & Trades', 'On-site', 18000, 'OPEN'],
    ['Translate Swahili to English documents', 'Translate short business documents accurately from Swahili to English.', 'Writing & Content', 'Remote', 6500, 'OPEN'],
    ['Logo animation for product launch', 'Create a short animated logo reveal for a product launch.', 'Video & Photography', 'Remote', 17000, 'OPEN'],
    ['Install CCTV camera system', 'Install and configure a four-camera CCTV system for a shop.', 'Technical & Trades', 'On-site', 28000, 'PENDING_REVIEW'],
    ['Prepare weekend meal deliveries', 'Cook and package healthy weekend meals for ten customers.', 'Business & Admin', 'On-site', 22000, 'OPEN'],
    ['Braiding and natural hair styling', 'Provide neat natural hair styling for a client appointment.', 'Design & Creative', 'On-site', 3000, 'OPEN'],
    ['Paint exterior business signage', 'Refresh painted exterior signage for a small business premises.', 'Design & Creative', 'On-site', 9000, 'OPEN'],
    ['Fix laptop software and speed issues', 'Clean malware, update software, and improve laptop performance.', 'Web & Software', 'On-site', 5000, 'OPEN'],
    ['Create Excel inventory tracker', 'Build an inventory tracker with simple stock alerts.', 'Business & Admin', 'Remote', 10500, 'OPEN'],
    ['Voice-over for radio advert', 'Record a clear English and Swahili voice-over for a short radio advert.', 'Writing & Content', 'Remote', 8000, 'OPEN'],
    ['Design and print event certificates', 'Design certificates and prepare print-ready files for an awards event.', 'Design & Creative', 'Remote', 9500, 'PENDING_REVIEW'],
    ['Repair electric cooker connection', 'Inspect and repair a domestic electric cooker connection.', 'Technical & Trades', 'On-site', 6500, 'OPEN'],
    ['Photography for small business products', 'Take clean catalogue images of locally made products.', 'Video & Photography', 'On-site', 14500, 'OPEN'],
    ['Form Four chemistry revision', 'Run focused chemistry revision sessions for a Form Four student.', 'Tutoring & Coaching', 'Hybrid', 11000, 'OPEN'],
    ['Delivery rider for same-day orders', 'Handle same-day local deliveries for a growing online shop.', 'Technical & Trades', 'On-site', 12000, 'OPEN'],
    ['Install kitchen cabinet handles', 'Fit new handles and make small alignment adjustments to kitchen cabinets.', 'Technical & Trades', 'On-site', 4000, 'OPEN'],
    ['Prepare CVs for graduate cohort', 'Create and polish professional CVs for ten recent graduates.', 'Writing & Content', 'Remote', 15000, 'OPEN'],
    ['Mow and tidy compound', 'Mow grass, trim edges, and remove garden waste from a compound.', 'Technical & Trades', 'On-site', 5500, 'OPEN'],
    ['Create wedding invitation suite', 'Design a complete digital wedding invitation and RSVP card suite.', 'Design & Creative', 'Remote', 8500, 'OPEN'],
    ['Basic motorcycle service', 'Perform an oil change and basic inspection for a delivery motorcycle.', 'Technical & Trades', 'On-site', 4500, 'PENDING_REVIEW'],
  ]
  const clientEmails = people.filter(([, , role]) => role === UserRole.CLIENT).map(([, email]) => email)
  variedJobs.forEach((job, index) => jobSeeds.push([clientEmails[index % clientEmails.length], ...job]))
  for (const [clientEmail, title, description, category, arrangement, budget, status] of jobSeeds) {
    const client = await prisma.user.findUniqueOrThrow({ where: { email: clientEmail } })
    const existing = await prisma.job.findFirst({ where: { clientId: client.id, title } })
    const data = { title, description, category, arrangement, budget, status, clientId: client.id, deadline: new Date('2026-12-31') }
    if (existing) await prisma.job.update({ where: { id: existing.id }, data })
    else await prisma.job.create({ data })
  }
  const workers = await prisma.user.findMany({ where: { role: UserRole.WORKER }, orderBy: { email: 'asc' } })
  const profileHeadlines = ['Graphic Designer', 'Plumbing Assistant', 'Digital Marketing Trainee', 'Photography Creative', 'Electrical Technician', 'Virtual Assistant', 'Video Editor', 'Maths Tutor']
  const profileLocations = ['Nairobi, Kenya', 'Kisumu, Kenya', 'Nakuru, Kenya', 'Mombasa, Kenya', 'Eldoret, Kenya']
  const skillSets = [['Graphic Design', 'Brand Identity', 'Figma'], ['Plumbing', 'Pipe Repair', 'Maintenance'], ['Social Media', 'Content Writing', 'Canva'], ['Photography', 'Photo Editing', 'Videography'], ['Electrical Wiring', 'Lighting', 'Safety Checks'], ['Data Entry', 'Research', 'Customer Support'], ['Video Editing', 'CapCut', 'Storytelling'], ['Tutoring', 'Mathematics', 'Science']]
  for (const [index, worker] of workers.entries()) {
    const headline = profileHeadlines[index % profileHeadlines.length]
    await prisma.workerProfile.upsert({
      where: { userId: worker.id },
      update: {},
      create: { userId: worker.id, headline, location: profileLocations[index % profileLocations.length], bio: `${worker.name} is building practical experience through Workify opportunities and portfolio work.`, skills: skillSets[index % skillSets.length], available: true, availabilityHours: 20 },
    })
  }
  const openJobs = await prisma.job.findMany({ where: { status: 'OPEN' }, include: { client: true }, orderBy: { title: 'asc' }, take: 18 })
  for (const [index, job] of openJobs.entries()) {
    const worker = workers[index % workers.length]
    const application = await prisma.jobApplication.upsert({
      where: { jobId_workerId: { jobId: job.id, workerId: worker.id } },
      update: { coverNote: `Hello, I am interested in ${job.title} and would be happy to discuss the work.`, status: 'SUBMITTED' },
      create: { jobId: job.id, workerId: worker.id, coverNote: `Hello, I am interested in ${job.title} and would be happy to discuss the work.` },
    })
    const conversation = await prisma.conversation.upsert({
      where: { applicationId: application.id },
      update: {},
      create: { applicationId: application.id, clientId: job.clientId, workerId: worker.id },
    })
    const messageCount = await prisma.message.count({ where: { conversationId: conversation.id } })
    if (messageCount === 0) await prisma.message.createMany({ data: [
      { conversationId: conversation.id, senderId: worker.id, body: `Hello ${job.client.name}, I have applied for “${job.title}”. I would be glad to share how I can help.` },
      { conversationId: conversation.id, senderId: job.clientId, body: `Thanks ${worker.name.split(' ')[0]}. I have received your application and will review it shortly.` },
    ] })
  }
  console.log(`Seeded ${people.length} Workify demonstration users.`)
  console.log(`Seeded ${jobSeeds.length} client-owned demonstration jobs and ${openJobs.length} application conversations.`)
  console.log('Demo password for every seeded account: WorkifyDemo2026!')
}

seed().catch((error) => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())
