<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Suggestion extends Model
{
    protected $fillable = [
        'category',
        'keywords',
        'suggestion_text',
        'difficulty',
        'score',
    ];
}
