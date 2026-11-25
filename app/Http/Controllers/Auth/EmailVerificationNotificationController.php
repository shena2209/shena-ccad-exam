<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\EmailVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EmailVerificationNotificationController extends Controller
{
    /**
     * Send a new email verification notification.
     */
    public function store(Request $request, EmailVerificationService $service): RedirectResponse
    {
        if ($service->isVerified($request->user())) {
            return redirect()->intended(route('dashboard', absolute: false));
        }

        $service->sendVerificationNotification($request->user());

        return back()->with('status', 'verification-link-sent');
    }
}
