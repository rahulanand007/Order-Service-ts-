import logger from '../../logger';

export const callbacks = {
  // Add your callback functions here
  // Example:
  // exampleCallback: (params: string[]) => {
  //   console.log('Callback executed with params:', params);
  // },
  // Add more callbacks as needed
  SampleCallback: (params: string[]): void => {
    logger.log('SampleCallback executed with params:', params);
  },
};
