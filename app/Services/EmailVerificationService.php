<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Facades\DB;

class EmailVerificationService
{
    public function isVerified(User $user): bool
    {
        return $user->hasVerifiedEmail();
    }

    public function sendVerificationNotification(User $user): void
    {
        if (! $user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();
        }
    }

    public function markAsVerified(User $user): bool
    {
        $verifiedUser = DB::transaction(function () use ($user): ?User {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->getKey());

            if ($lockedUser->hasVerifiedEmail() || ! $lockedUser->markEmailAsVerified()) {
                return null;
            }

            return $lockedUser;
        });

        if ($verifiedUser !== null) {
            event(new Verified($verifiedUser));
        }

        return $verifiedUser !== null;
    }
}
