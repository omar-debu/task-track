import Navbar from '@/components/Navbar'
import { motion } from 'framer-motion'
import { LightBulbIcon } from '@heroicons/react/24/outline'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
    },
  },
};

export default function Home() {
  return (
    <>
      <div className="relative pt-24 min-h-screen bg-eco-bg dark:bg-eco-bg-dark text-eco-leaf dark:text-eco-leaf-dark flex flex-col items-center justify-center transition-colors duration-500 overflow-x-hidden">
        <div className="relative z-10">
          <Navbar />

          <main className="w-full max-w-5xl mx-auto flex flex-col items-center px-4 py-20 relative z-10">
            <motion.div 
              className="mb-16 text-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.h1 
                className="text-4xl md:text-6xl font-extrabold font-display bg-gradient-to-r from-eco-leaf to-green-600 dark:from-eco-leaf-dark dark:to-green-400 bg-clip-text text-transparent mb-4"
                variants={itemVariants}
              >
                Organisez votre vie, <span className="text-eco-earth dark:text-eco-earth-dark">avec élégance</span>.
              </motion.h1>
              <motion.p 
                className="text-base md:text-lg text-eco-muted dark:text-eco-muted-dark max-w-2xl mx-auto font-medium"
                variants={itemVariants}
              >
                OrderlyLife est votre partenaire pour une productivité raffinée. Suivez vos tâches, gérez vos objectifs et visualisez vos succès dans une interface naturelle et intuitive. Découvrez aussi le mode nuit éco, inspiré de la forêt et de la nature nocturne.
              </motion.p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mb-16"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div 
                className="bg-eco-surface dark:bg-eco-surface-dark rounded-2xl shadow-lg p-8 flex flex-col items-center text-center border border-eco-leaf/20 dark:border-eco-leaf-dark/20 hover:shadow-eco-shadow dark:hover:shadow-eco-shadow-dark hover:-translate-y-2 transition-all duration-300 group"
                variants={itemVariants}
              >
                <span className="mb-4">
                  <svg className="w-10 h-10 text-eco-leaf dark:text-eco-leaf-dark"  fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </span>
                <h2 className="font-bold text-eco-leaf dark:text-eco-leaf-dark mb-2 text-xl tracking-wide">Tâches du Jour</h2>
                <p className="text-eco-muted dark:text-eco-muted-dark text-sm">Gérez vos priorités avec une clarté et une efficacité inégalées.</p>
              </motion.div>
              <motion.div 
                className="bg-eco-surface dark:bg-eco-surface-dark rounded-2xl shadow-lg p-8 flex flex-col items-center text-center border border-eco-leaf/20 dark:border-eco-leaf-dark/20 hover:shadow-eco-shadow dark:hover:shadow-eco-shadow-dark hover:-translate-y-2 transition-all duration-300 group"
                variants={itemVariants}
              >
                <span className="mb-4">
                  <svg className="w-10 h-10 text-eco-sun dark:text-eco-sun-dark" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18M12 15.75h.008v.008H12v-.008z"></path></svg>
                </span>
                <h2 className="font-bold text-eco-sun dark:text-eco-sun-dark mb-2 text-xl tracking-wide">Calendrier Intégré</h2>
                <p className="text-eco-muted dark:text-eco-muted-dark text-sm">Visualisez vos échéances et vos succès sur un calendrier épuré.</p>
              </motion.div>
              <motion.div 
                className="bg-eco-surface dark:bg-eco-surface-dark rounded-2xl shadow-lg p-8 flex flex-col items-center text-center border border-eco-leaf/20 dark:border-eco-leaf-dark/20 hover:shadow-eco-shadow dark:hover:shadow-eco-shadow-dark hover:-translate-y-2 transition-all duration-300 group"
                variants={itemVariants}
              >
                <span className="mb-4">
                <svg className="w-10 h-10 text-eco-earth dark:text-eco-earth-dark" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 01-8.11 3.084A12 12 0 012.25 18z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 12a9.75 9.75 0 01-9.75 9.75c-4.418 0-8.138-3.064-9.28-7.195a9.75 9.75 0 0119.03-2.555z"></path></svg>
                </span>
                <h2 className="font-bold text-eco-earth dark:text-eco-earth-dark mb-2 text-xl tracking-wide">Suivi de Progrès</h2>
                <p className="text-eco-muted dark:text-eco-muted-dark text-sm">Analysez votre progression grâce à des statistiques claires et motivantes.</p>
              </motion.div>
              <motion.div 
                className="bg-eco-surface dark:bg-eco-surface-dark rounded-2xl shadow-lg p-8 flex flex-col items-center text-center border border-eco-leaf/20 dark:border-eco-leaf-dark/20 hover:shadow-eco-shadow dark:hover:shadow-eco-shadow-dark hover:-translate-y-2 transition-all duration-300 group"
                variants={itemVariants}
              >
                <a href="/objectives" className="flex flex-col items-center">
                  <LightBulbIcon className="w-10 h-10 text-eco-sun dark:text-eco-sun-dark mb-4" />
                  <h2 className="font-bold text-eco-sun dark:text-eco-sun-dark mb-2 text-xl tracking-wide">Objectifs</h2>
                  <p className="text-eco-muted dark:text-eco-muted-dark text-sm">Créez, suivez et atteignez vos grands objectifs avec l'aide de l'IA.</p>
                </a>
              </motion.div>
            </motion.div>
          </main>
        </div>
        <footer className="w-full text-center p-6 text-eco-muted dark:text-eco-muted-dark text-xs">
          &copy; {new Date().getFullYear()} OrderlyLife. Tous droits réservés.
        </footer>
      </div>
    </>
  )
} 