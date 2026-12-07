# BrainSpark security rollout

The website and Firebase are separate deployments. Use the project owner's signed-in workstation for the following steps. The Firebase project ID is `brain-sprak`.

1. Compare the currently published Firestore rules with the repository version. Preserve any additional production restrictions. Run the included parent-slot migration in preview mode with `python migrate-parent-slots.py --project brain-sprak`. Review and resolve legacy family conflicts. During cutover, apply that migration after publishing the rules and before opening the updated website.
2. Reserve existing usernames before accepting registrations with the new website. From this directory, install `google-cloud-firestore` in a Python environment and authenticate with Application Default Credentials. Run `python migrate-friend-directory.py` for a read-only preview. Resolve any ownership conflicts, then run `python migrate-friend-directory.py --apply`. The script copies display names, usernames, grades and leaderboard statistics. Re-running it is safe. Coordinate the cutover with registrations so newly created legacy accounts are included.
3. With the Firebase CLI signed in to the intended project, publish the reviewed rules with `firebase deploy --project brain-sprak --only firestore:rules,storage`. If Storage has never been enabled, leave it disabled and deploy only `firestore:rules`. The supplied Storage policy denies all client file access because BrainSpark has no upload feature.
4. In Firebase Authentication, set the minimum password length to 12 and use the **Require** enforcement mode. Review email enumeration protection and Identity Toolkit sign-in quotas. Existing credentials may require a password reset when enforcement is enabled. In Google Cloud Credentials, review the Firebase web key's API restrictions and application restrictions against all authorized production domains.
5. Release the matching static website. Existing approved links remain usable. For new family requests, parents must share the new QR code or invite string from My Family. Previous UID-based invite codes are retired.

For a repeatable local Firestore check, run `firebase emulators:exec --only firestore --project demo-family "node tests/firestore-access.cjs"` from this directory. The suite uses loopback and synthetic accounts.

The friend directory permits signed-in users to look up an exact username or a known public profile ID. User documents containing settings, history, friend lists and recovery emails are private to the owner. Scores are self-reported game statistics and carry no account permissions.

[Firebase web API keys](https://firebase.google.com/docs/projects/api-keys) · [Password authentication and password policy](https://firebase.google.com/docs/auth/web/password-auth)
