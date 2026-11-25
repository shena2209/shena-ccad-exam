<?php

namespace App\Http\Controllers;

use App\Services\SchoolDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(SchoolDashboardService $service): Response
    {
        return Inertia::render('dashboard', $service->overview());
    }
}
