<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;
use Illuminate\Support\Facades\Storage;
use App\Models\User;
use Illuminate\Support\Facades\DB;



class StudentController extends Controller
{
    public function store(Request $request)
    {
        // Only students can create their own profile
        if ($request->user()->role !== 'student') {
            return response()->json([
                'success' => false,
                'message' => 'Only students can create a student profile.',
            ], 403);
        }

        // Check if profile already exists
        if ($request->user()->student) {
            return response()->json([
                'success' => false,
                'message' => 'Student profile already exists.',
            ], 409);
        }

        // Validate student information
        $validated = $request->validate([
            'student_id' => 'required|string|max:50|unique:students,student_id',
            'phone' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other',
            'address' => 'nullable|string|max:500',
            'department' => 'required|string|max:100',
            'semester' => 'required|integer|min:1|max:12',
            'enrollment_date' => 'required|date',
        ]);

        // Create profile for authenticated student
        $student = $request->user()->student()->create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Student profile created successfully!',
            'student' => $student,
        ], 201);

        
    }

    public function show(Request $request)
{
    $student = $request->user()->student;

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student profile not found.',
        ], 404);
    }

    return response()->json([
        'success' => true,
        'message' => 'Student profile retrieved successfully!',
        'student' => $student,
    ], 200);
}
// update student profile
public function update(Request $request)
{
    $student = $request->user()->student;

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student profile not found.',
        ], 404);
    }

    $validated = $request->validate([
        'phone' => 'sometimes|nullable|string|max:20',
        'date_of_birth' => 'sometimes|nullable|date',
        'gender' => 'sometimes|nullable|in:male,female,other',
        'address' => 'sometimes|nullable|string|max:500',
        'department' => 'sometimes|string|max:100',
        'semester' => 'sometimes|integer|min:1|max:12',
    ]);

    $student->update($validated);

    return response()->json([
        'success' => true,
        'message' => 'Student profile updated successfully!',
        'student' => $student,
    ]);
}

// Admin --view all student profiles

public function index(Request $request)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized access.',
        ], 403);
    }

    $search = $request->query('search');

    $students = Student::with('user:id,name,email')
        ->when($search, function ($query, $search) {
            $query->where(function ($q) use ($search) {
                $q->where('student_id', 'like', "%{$search}%")
                    ->orWhere('department', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        })
        ->latest()
        ->paginate(10);

    return response()->json([
        'success' => true,
        'message' => 'Students retrieved successfully!',
        'students' => $students,
    ]);
}

public function showStudent(Request $request, $id)
{
    // Only admin can view student details
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized. Admin access required.',
        ], 403);
    }

    $student = Student::with('user:id,name,email')->find($id);

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student not found.',
        ], 404);
    }

    return response()->json([
        'success' => true,
        'message' => 'Student details retrieved successfully!',
        'student' => $student,
    ], 200);
}
// Delete student profile (admin only)
public function destroy(Request $request, $id)
{
    // Only admin can delete student profiles
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized. Admin access required.',
        ], 403);
    }

    $student = Student::find($id);

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student not found.',
        ], 404);
    }

    $student->delete();

    return response()->json([
        'success' => true,
        'message' => 'Student profile deleted successfully!',
    ], 200);
}
// update student profile (admin only)
public function adminUpdate(Request $request, $id)
{
    // Only admin can update student profiles
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized. Admin access required.',
        ], 403);
    }

    $student = Student::find($id);

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student not found.',
        ], 404);
    }

    $validated = $request->validate([
        'phone' => 'sometimes|nullable|string|max:20',
        'date_of_birth' => 'sometimes|nullable|date',
        'gender' => 'sometimes|nullable|in:male,female,other',
        'address' => 'sometimes|nullable|string|max:500',
        'department' => 'sometimes|string|max:100',
        'semester' => 'sometimes|integer|min:1|max:12',
    ]);

    $student->update($validated);

    return response()->json([
        'success' => true,
        'message' => 'Student updated successfully!',
        'student' => $student,
    ]);
}

// Admin - Add new student with profile image
public function adminStore(Request $request)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized. Admin access required.',
        ], 403);
    }

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|unique:users,email',
        'password' => 'required|string|min:8',

        'student_id' => 'required|string|max:50|unique:students,student_id',
        'phone' => 'nullable|string|max:20',
        'date_of_birth' => 'nullable|date',
        'gender' => 'nullable|in:male,female,other',
        'address' => 'nullable|string|max:500',
        'department' => 'required|string|max:100',
        'semester' => 'required|integer|min:1|max:12',
        'enrollment_date' => 'required|date',

        'profile_image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
    ]);

    $imagePath = null;

    try {
        $student = DB::transaction(function () use ($validated, $request, &$imagePath) {

            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
            ]);

            $student = $user->student()->create([
                'student_id' => $validated['student_id'],
                'phone' => $validated['phone'] ?? null,
                'date_of_birth' => $validated['date_of_birth'] ?? null,
                'gender' => $validated['gender'] ?? null,
                'address' => $validated['address'] ?? null,
                'department' => $validated['department'],
                'semester' => $validated['semester'],
                'enrollment_date' => $validated['enrollment_date'],
            ]);

            if ($request->hasFile('profile_image')) {
                $imagePath = $request->file('profile_image')
                    ->store('student-profile', 'public');

                $user->profile_image = $imagePath;
                $user->save();

                $student->profile_image = $imagePath;
                $student->save();
            }

            return $student;
        });

    } catch (\Throwable $e) {
        if ($imagePath) {
            Storage::disk('public')->delete($imagePath);
        }

        throw $e;
    }

    $student->load('user:id,name,email,profile_image');

    return response()->json([
        'success' => true,
        'message' => 'Student added successfully!',
        'student' => $student,
        'image_url' => $student->profile_image
            ? asset('storage/' . $student->profile_image)
            : null,
    ], 201);
}


public function analytics(Request $request)
{
    if ($request->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized access.',
        ], 403);
    }

    // Total students
    $totalStudents = Student::count();

    // Department-wise students
    $departmentStats = Student::selectRaw(
        'department, COUNT(*) as total'
    )
        ->groupBy('department')
        ->orderByDesc('total')
        ->get();

    // Semester-wise students
    $semesterStats = Student::selectRaw(
        'semester, COUNT(*) as total'
    )
        ->groupBy('semester')
        ->orderBy('semester')
        ->get();

    // Monthly registrations (last 6 months)
    $monthlyStats = Student::selectRaw(
        "DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as total"
    )
        ->where('created_at', '>=', now()->subMonths(5)->startOfMonth())
        ->groupBy('month')
        ->orderBy('month')
        ->get();

    return response()->json([
        'success' => true,
        'message' => 'Analytics retrieved successfully!',
        'analytics' => [
            'total_students' => $totalStudents,
            'department_stats' => $departmentStats,
            'semester_stats' => $semesterStats,
            'monthly_stats' => $monthlyStats,
        ],
    ]);
}

public function uploadProfileImage(Request $request)
{
    $student = $request->user()->student;

    if (!$student) {
        return response()->json([
            'success' => false,
            'message' => 'Student profile not found.',
        ], 404);
    }

    $validated = $request->validate([
        'profile_image' => [
            'required',
            'image',
            'mimes:jpg,jpeg,png,webp',
            'max:2048',
        ],
    ]);

    // Store the new image
    $path = $validated['profile_image']->store(
        'student-profile',
        'public'
    );

    // Remove the previous image after successful upload
    if ($student->profile_image) {
        Storage::disk('public')->delete($student->profile_image);
    }

    $student->profile_image = $path;
    $student->save();

    return response()->json([
        'success' => true,
        'message' => 'Profile image uploaded successfully!',
        'profile_image' => $path,
        'image_url' => Storage::disk('public')->url($path),
    ]);
}
    
}