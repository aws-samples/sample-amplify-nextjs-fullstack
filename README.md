# Deploy a full-stack Next.js task app with sign-in and a PostgreSQL database to AWS Amplify

This sample is a full-stack task app built with Next.js 16 (server-side rendering). It deploys to AWS Amplify. Users sign up, sign in, and add, edit, complete, and delete their own tasks, with optional due dates. The backend is a PostgreSQL database, Better Auth sign-in, and a PostgREST-compatible Data API, and row-level security keeps each user's tasks private.

Deploy this app with only the `aws amplifygen3` commands in this README.

This sample is for learning and demonstration. It isn't meant for production use as is.

## Deploy

Requirements: the latest AWS CLI v2 and AWS credentials.

### Deploy to preview

To deploy this app to a preview environment in AWS, run this command from the repo root:

```bash
aws amplifygen3 deploy
```

The same command creates the backend (a PostgreSQL database, Better Auth sign-in and a PostgREST-compatible Data API) and applies the migrations in `migrations/`.

After the deploy, open the URL on the `Visit:` line that the command prints. Run the command again to deploy each change to preview.

### Deploy to production

When the preview works, deploy to production:

```bash
aws amplifygen3 deploy -e production
```

Production keeps serving its current version until you run this command. Preview and production each have their own database and users, so sign up separately in each.

## Develop locally

Run the whole app on your computer, with a local PostgreSQL database, sign-in, and Data API. You don't need an AWS account, and it costs nothing. Docker or Finch must be running.

```bash
npm install
aws amplifygen3 local run
```

`local run` applies the migrations and starts the app at `http://localhost:3000`, the origin that the local backend trusts in `amplify.jsonc`. Local users and tasks stay on your computer. Without Docker or Finch, deploy to preview instead and test there.

To check that each user sees only their own tasks, run `npm run test:rls` while the local backend runs.

## Roll back a deployment

AWS Amplify supports instant rollbacks. To roll back to the previous deployment, run:

```bash
aws amplifygen3 rollback --env production
```

To confirm the rollback, run `aws amplifygen3 deployment get --env production`. The `Deployment id` line shows the deployment that serves your site.

A rollback switches the website only. The database keeps every migration that was applied.

For more detail, see [Promote a deployment](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-your-app-promote.html).

## Free tier

This app runs on the free Basic plan, which includes hosting, a PostgreSQL database, sign-in, and a data API. Amplify never bills you on Basic.

For plans and limits, see [AWS Amplify pricing](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).

## Clean up

To delete the app and everything it created in AWS, run:

```bash
aws amplifygen3 app delete --app tasks
```

This deletes the app's preview and production environments. It also deletes the backend, with its databases and users. You can't undo it.

## Learn more

- [AWS Amplify](https://aws.amazon.com/amplify/)
- [AWS Amplify documentation](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html)

## Security

See [CONTRIBUTING](CONTRIBUTING.md#security-issue-notifications) for more information.

## License

This sample is licensed under the MIT-0 License. See the [LICENSE](LICENSE) file.
