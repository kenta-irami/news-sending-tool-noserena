import * as cron from 'node-cron';
import { NewsProcessor } from './newsProcessor';

export class Scheduler {
  private newsProcessor: NewsProcessor;
  private task: cron.ScheduledTask | null = null;

  constructor(newsProcessor: NewsProcessor) {
    this.newsProcessor = newsProcessor;
  }

  start(hour: number = 8, minute: number = 0, timezone: string = 'Asia/Tokyo'): void {
    const cronExpression = `${minute} ${hour} * * *`;
    
    console.log(`Scheduling daily news delivery at ${hour}:${minute.toString().padStart(2, '0')} (${timezone})`);
    
    this.task = cron.schedule(cronExpression, async () => {
      console.log('Starting scheduled news processing...');
      try {
        await this.newsProcessor.processAndSend();
        console.log('Scheduled news processing completed successfully');
      } catch (error) {
        console.error('Error in scheduled news processing:', error);
      }
    }, {
      scheduled: true,
      timezone
    });
  }

  stop(): void {
    if (this.task) {
      this.task.stop();
      this.task = null;
      console.log('Scheduler stopped');
    }
  }

  async runOnce(): Promise<void> {
    console.log('Running news processing once...');
    try {
      await this.newsProcessor.processAndSend();
      console.log('One-time news processing completed successfully');
    } catch (error) {
      console.error('Error in one-time news processing:', error);
      throw error;
    }
  }

  isRunning(): boolean {
    return this.task !== null;
  }
}