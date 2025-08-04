import { NewsProcessor } from './services/newsProcessor';
import { Scheduler } from './services/scheduler';
import { config } from './config';

async function main() {
  console.log('🚀 Starting Tech News Delivery System...');
  
  const processor = new NewsProcessor();
  const scheduler = new Scheduler(processor);

  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case 'test':
        console.log('Running pipeline test...');
        await processor.testPipeline();
        break;
        
      case 'run-once':
        console.log('Running news processing once...');
        await scheduler.runOnce();
        break;
        
      case 'start':
      default:
        console.log('Starting scheduled news delivery...');
        scheduler.start(
          config.schedule.hour,
          config.schedule.minute,
          config.schedule.timezone
        );
        
        console.log(`✅ Scheduler started! Next delivery at ${config.schedule.hour}:${config.schedule.minute.toString().padStart(2, '0')} (${config.schedule.timezone})`);
        console.log('Press Ctrl+C to stop.');
        
        process.on('SIGINT', () => {
          console.log('\n🛑 Stopping scheduler...');
          scheduler.stop();
          process.exit(0);
        });
        
        break;
    }
  } catch (error) {
    console.error('❌ Application error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { NewsProcessor, Scheduler };