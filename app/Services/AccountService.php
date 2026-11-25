<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class AccountService
{
    public function updateProfile(User $user, array $data): User
    {
        return DB::transaction(function () use ($user, $data): User {
            $user->fill([
                'name' => trim(strip_tags($data['name'])),
                'email' => strtolower(trim($data['email'])),
            ]);

            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }

            $user->save();

            return $user;
        });
    }

    public function updatePassword(User $user, string $password): void
    {
        DB::transaction(fn () => $user->update(['password' => $password]));
    }

    public function deleteAccount(User $user): void
    {
        DB::transaction(function () use ($user): void {
            Auth::logout();
            $user->delete();
        });
    }
}
