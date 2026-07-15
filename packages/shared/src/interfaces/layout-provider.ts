export interface LayoutInput {
  readonly slides: Array<{
    readonly index: number;
    readonly title: string;
    readonly subtitle?: string;
    readonly body: string;
    readonly cta?: string;
    readonly imagePath?: string;
  }>;
  readonly brand: {
    readonly name: string;
    readonly primaryColor: string;
    readonly secondaryColor: string;
  };
  readonly platform: string;
  readonly outputDir: string;
  readonly assetsDir: string;
}

export interface LayoutOutput {
  readonly projectDir: string;
  readonly renderedVideo?: string;
  readonly slides: string[];
  readonly lintPassed: boolean;
}

export interface LayoutProvider {
  readonly name: string;
  build(input: LayoutInput): Promise<LayoutOutput>;
}
