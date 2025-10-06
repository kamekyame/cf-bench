import * as cdk from "aws-cdk-lib";

export class CfLeTestStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const bucket = new cdk.aws_s3.Bucket(this, "WebsiteBucket", {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    new cdk.aws_s3_deployment.BucketDeployment(this, "DeployWebsite", {
      sources: [cdk.aws_s3_deployment.Source.asset("./website")],
      destinationBucket: bucket,
    });

    const s3BucketOrigin = cdk.aws_cloudfront_origins.S3BucketOrigin
      .withOriginAccessControl(bucket);

    const default0CachePolicy = new cdk.aws_cloudfront.CachePolicy(
      this,
      "Default0CachePolicy",
      {
        defaultTtl: cdk.Duration.seconds(0),
      },
    );

    const viewerRequestEdgeFunction = new cdk.aws_cloudfront.experimental
      .EdgeFunction(
      this,
      "EdgeFunctionViewerRequest",
      {
        code: cdk.aws_lambda.Code.fromAsset("lambdaedge/viewer-request"),
        handler: "index.handler",
        runtime: cdk.aws_lambda.Runtime.NODEJS_LATEST,
      },
    );

    const viewerResponseEdgeFunction = new cdk.aws_cloudfront.experimental
      .EdgeFunction(
      this,
      "EdgeFunctionViewerResponse",
      {
        code: cdk.aws_lambda.Code.fromAsset("lambdaedge/viewer-response"),
        handler: "index.handler",
        runtime: cdk.aws_lambda.Runtime.NODEJS_LATEST,
      },
    );

    const originRequestEdgeFunction = new cdk.aws_cloudfront.experimental
      .EdgeFunction(
      this,
      "EdgeFunctionOriginRequest",
      {
        code: cdk.aws_lambda.Code.fromAsset("lambdaedge/origin-request"),
        handler: "index.handler",
        runtime: cdk.aws_lambda.Runtime.NODEJS_LATEST,
      },
    );

    const originResponseEdgeFunction = new cdk.aws_cloudfront.experimental
      .EdgeFunction(
      this,
      "EdgeFunctionOriginResponse",
      {
        code: cdk.aws_lambda.Code.fromAsset("lambdaedge/origin-response"),
        handler: "index.handler",
        runtime: cdk.aws_lambda.Runtime.NODEJS_LATEST,
      },
    );

    const distribution = new cdk.aws_cloudfront.Distribution(
      this,
      "WebsiteDistribution",
      {
        defaultBehavior: { origin: s3BucketOrigin },
        additionalBehaviors: {
          "script-hit.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy
              .CACHING_OPTIMIZED_FOR_UNCOMPRESSED_OBJECTS,
          },
          "script-refreshhit.js": {
            origin: s3BucketOrigin,
            cachePolicy: default0CachePolicy,
          },
          "script-miss.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy.CACHING_DISABLED,
          },
          "script-le1.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy.CACHING_DISABLED,
            edgeLambdas: [
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.VIEWER_REQUEST,
                functionVersion: viewerRequestEdgeFunction.currentVersion,
              },
            ],
          },
          "script-le2.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy.CACHING_DISABLED,
            edgeLambdas: [
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.VIEWER_REQUEST,
                functionVersion: viewerRequestEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.ORIGIN_REQUEST,
                functionVersion: originRequestEdgeFunction.currentVersion,
              },
            ],
          },
          "script-le3.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy.CACHING_DISABLED,
            edgeLambdas: [
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.VIEWER_REQUEST,
                functionVersion: viewerRequestEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.ORIGIN_REQUEST,
                functionVersion: originRequestEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.ORIGIN_RESPONSE,
                functionVersion: originResponseEdgeFunction.currentVersion,
              },
            ],
          },
          "script-le4.js": {
            origin: s3BucketOrigin,
            cachePolicy: cdk.aws_cloudfront.CachePolicy.CACHING_DISABLED,
            edgeLambdas: [
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.VIEWER_REQUEST,
                functionVersion: viewerRequestEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.ORIGIN_REQUEST,
                functionVersion: originRequestEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.ORIGIN_RESPONSE,
                functionVersion: originResponseEdgeFunction.currentVersion,
              },
              {
                eventType:
                  cdk.aws_cloudfront.LambdaEdgeEventType.VIEWER_RESPONSE,
                functionVersion: viewerResponseEdgeFunction.currentVersion,
              },
            ],
          },
        },
      },
    );

    new cdk.CfnOutput(this, "URL", {
      value: "https://" + distribution.distributionDomainName,
    });
  }
}

const app = new cdk.App();
new CfLeTestStack(app, "CloudFrontLambdedgeTestStack", {
  env: {
    region: "ap-northeast-1",
  },
});
