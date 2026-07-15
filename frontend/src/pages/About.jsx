const About = () => (
  <div className="max-w-4xl mx-auto px-4 py-16">
    <h1 className="text-4xl font-bold mb-6">About QuickBook</h1>
    <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
      QuickBook is a modern online appointment scheduling platform built with the MERN stack. We connect patients, students, and clients with healthcare professionals, faculty members, consultants, tutors, and lawyers through a secure and intuitive booking experience.
    </p>
    <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
      Our mission is to eliminate the friction of manual appointment booking by providing real-time availability, automated confirmations, smart reminders, and comprehensive dashboards for users, providers, and administrators.
    </p>
    <div className="grid sm:grid-cols-3 gap-6 mt-12">
      {[
        { num: '10K+', label: 'Appointments Booked' },
        { num: '500+', label: 'Doctors' },
        { num: '99.9%', label: 'Uptime' },
      ].map((s) => (
        <div key={s.label} className="card text-center">
          <p className="text-3xl font-bold text-primary-600">{s.num}</p>
          <p className="text-gray-500 mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  </div>
);

export default About;
