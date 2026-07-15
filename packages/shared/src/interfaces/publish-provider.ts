import type { PublicationRequest, Publication } from '../types/publication';

export interface PublishProvider {
  readonly name: string;
  readonly platform: string;
  publish(request: PublicationRequest): Promise<Publication>;
  validate(request: PublicationRequest): Promise<boolean>;
}
